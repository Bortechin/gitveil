import fs from "node:fs/promises";
import path from "node:path";
import {
  calculateRiskScore,
  computeFingerprint,
  DEFAULT_MAX_FILE_SIZE,
  Finding,
  FindingCandidate,
  GitveilConfig,
  isSeverityAtOrAbove,
  normalizePath,
  redactPath,
  redactSecret,
  ScanReport,
  ScanSummary,
  Severity,
  SEVERITY_ORDER,
  TOOL_NAME,
  VERSION
} from "@gitveil/shared";
import { defaultRuleRegistry } from "@gitveil/rules";
import { buildStagedIgnoreFilter, walkRepository } from "./file-walker.js";
import {
  getGitRoot,
  getStagedFileContent,
  getStagedFileList,
  isGitRepository
} from "./git.js";
import { isValidThreshold, loadConfig, VALID_THRESHOLDS } from "./config.js";
import { loadBaseline } from "./baseline.js";
import { decodeText, isBinaryBuffer } from "./binary.js";

export interface ScanOptions {
  targetPath?: string;
  staged?: boolean;
  failOn?: Severity | "never";
  includeIgnored?: boolean;
  baselinePath?: string;
  disabledRules?: string[];
  maxFileSize?: number;
  verbose?: boolean;
}

export interface ScanExecutionResult {
  report: ScanReport;
  blockingFindingsCount: number;
  exitCode: number;
}

const GENERIC_RULES = new Set(["generic-bearer-token", "hardcoded-password", "high-entropy-secret"]);
const WHOLE_FILE_RULES = new Set(["env-file", "credential-file"]);

function dropDuplicateCandidates(candidates: FindingCandidate[]): FindingCandidate[] {
  return candidates.filter((candidate, index) => {
    if (!GENERIC_RULES.has(candidate.ruleId)) return true;
    return !candidates.some(
      (other, otherIndex) =>
        other.line === candidate.line &&
        !WHOLE_FILE_RULES.has(other.ruleId) &&
        (!GENERIC_RULES.has(other.ruleId) || otherIndex < index) &&
        isSeverityAtOrAbove(other.severity, candidate.severity) &&
        (other.rawSecret.includes(candidate.rawSecret) ||
          candidate.rawSecret.includes(other.rawSecret))
    );
  });
}

function createPreview(candidate: FindingCandidate): string {
  if (WHOLE_FILE_RULES.has(candidate.ruleId)) return "";
  return candidate.category === "path"
    ? redactPath(candidate.rawSecret)
    : redactSecret(candidate.rawSecret);
}

export class GitveilScanner {
  public async scan(options: ScanOptions = {}): Promise<ScanExecutionResult> {
    const startTime = Date.now();
    const rawTarget = options.targetPath || ".";
    const resolvedTarget = path.resolve(rawTarget);

    try {
      const stats = await fs.stat(resolvedTarget);
      if (!stats.isDirectory()) {
        throw new Error(`Target path is not a directory: ${resolvedTarget}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Cannot access target directory: ${msg}`);
    }

    const config: GitveilConfig = await loadConfig(resolvedTarget);

    const failOn: Severity | "never" =
      options.failOn ?? config.severityThreshold ?? "high";
    if (!isValidThreshold(failOn)) {
      throw new Error(`Unknown severity "${failOn}". Use one of: ${VALID_THRESHOLDS.join(", ")}`);
    }
    const maxFileSize =
      options.maxFileSize ?? config.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
    const includeIgnored = options.includeIgnored ?? config.includeIgnored ?? false;

    const disabledRules = [
      ...(options.disabledRules || []),
      ...(config.disabledRules || [])
    ];

    const baselineFingerprints = await loadBaseline(
      resolvedTarget,
      options.baselinePath
    );

    const allowlistSet = new Set(config.allowlist || []);

    let filesScanned = 0;
    let filesIgnored = 0;
    let binaryFilesSkipped = 0;

    interface ScannableItem {
      relativePath: string;
      content: string;
      fileSize: number;
    }

    const itemsToScan: ScannableItem[] = [];

    if (options.staged) {
      const isGit = await isGitRepository(resolvedTarget);
      if (!isGit) {
        throw new Error(
          "No Git repository found. --staged can only be used inside a Git repository."
        );
      }

      const gitRoot = await getGitRoot(resolvedTarget);
      const stagedFiles = await getStagedFileList(gitRoot);
      const stagedIgnore = includeIgnored
        ? null
        : await buildStagedIgnoreFilter(resolvedTarget, config.ignore);

      for (const relPath of stagedFiles) {
        const fullPath = path.join(gitRoot, relPath);

        const relativeToTarget = path.relative(resolvedTarget, fullPath);
        if (relativeToTarget.startsWith("..") && resolvedTarget !== gitRoot) {
          continue;
        }

        const normalizedRel = normalizePath(path.relative(resolvedTarget, fullPath));

        if (stagedIgnore?.ignores(normalizedRel)) {
          filesIgnored++;
          continue;
        }

        const buffer = await getStagedFileContent(gitRoot, relPath);
        if (buffer === null) {
          throw new Error(`Could not read the staged version of ${relPath}.`);
        }

        if (buffer.length > maxFileSize) {
          filesIgnored++;
          continue;
        }

        if (isBinaryBuffer(buffer)) {
          binaryFilesSkipped++;
          continue;
        }

        itemsToScan.push({
          relativePath: normalizedRel,
          content: decodeText(buffer),
          fileSize: buffer.length
        });
      }
    } else {
      const walkResult = await walkRepository({
        rootDir: resolvedTarget,
        maxFileSize,
        includeIgnored,
        userIgnorePatterns: config.ignore
      });

      filesIgnored = walkResult.filesIgnored;
      binaryFilesSkipped = walkResult.binaryFilesSkipped;

      for (const file of walkResult.scannableFiles) {
        try {
          const content = decodeText(await fs.readFile(file.absolutePath));
          itemsToScan.push({
            relativePath: file.relativePath,
            content,
            fileSize: file.fileSize
          });
        } catch {}
      }
    }

    filesScanned = itemsToScan.length;

    const activeRules = defaultRuleRegistry.getActiveRules(disabledRules);

    const findings: Finding[] = [];
    const countsBySeverity: Record<Severity, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0
    };

    let blockingCount = 0;

    for (const item of itemsToScan) {
      const lines = item.content.split(/\r?\n/);
      const ruleContext = {
        filePath: path.join(resolvedTarget, item.relativePath),
        relativePath: item.relativePath,
        content: item.content,
        fileSize: item.fileSize,
        lines,
        isStaged: options.staged
      };

      const candidates = activeRules.flatMap((rule) => {
        try {
          return rule.scan(ruleContext);
        } catch {
          return [];
        }
      });

      for (const candidate of dropDuplicateCandidates(candidates)) {
        const fingerprint = computeFingerprint(
          candidate.ruleId,
          item.relativePath,
          candidate.rawSecret,
          candidate.line
        );

        if (allowlistSet.has(fingerprint) || baselineFingerprints.has(fingerprint)) {
          continue;
        }

        const finding: Finding = {
          id: fingerprint.slice(0, 10),
          ruleId: candidate.ruleId,
          ruleName: candidate.ruleName,
          category: candidate.category,
          severity: candidate.severity,
          message: candidate.message,
          file: item.relativePath,
          line: candidate.line,
          column: candidate.column,
          endLine: candidate.endLine,
          endColumn: candidate.endColumn,
          preview: createPreview(candidate),
          fingerprint,
          description: candidate.description,
          remediation: candidate.remediation
        };

        findings.push(finding);
        countsBySeverity[finding.severity]++;

        if (isSeverityAtOrAbove(finding.severity, failOn)) {
          blockingCount++;
        }
      }
    }

    findings.sort(
      (a, b) =>
        SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity] ||
        a.file.localeCompare(b.file) ||
        a.line - b.line
    );

    const durationMs = Date.now() - startTime;
    const { riskScore, riskLevel } = calculateRiskScore(
      findings,
      options.staged ?? false
    );

    const summary: ScanSummary = {
      filesScanned,
      filesIgnored,
      binaryFilesSkipped,
      findings: findings.length,
      countsBySeverity,
      riskScore,
      riskLevel,
      scanDurationMs: durationMs,
      stagedOnly: options.staged ?? false,
      timestamp: new Date().toISOString()
    };

    const report: ScanReport = {
      version: VERSION,
      scanner: {
        name: TOOL_NAME,
        version: VERSION
      },
      summary,
      findings
    };

    const exitCode = blockingCount > 0 ? 1 : 0;

    return {
      report,
      blockingFindingsCount: blockingCount,
      exitCode
    };
  }
}
