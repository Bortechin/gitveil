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
  TOOL_NAME,
  VERSION
} from "@gitveil/shared";
import { defaultRuleRegistry } from "@gitveil/rules";
import { walkRepository } from "./file-walker.js";
import {
  getGitRoot,
  getStagedFileContent,
  getStagedFileList,
  isGitRepository
} from "./git.js";
import { loadConfig } from "./config.js";
import { loadBaseline } from "./baseline.js";
import { isBinaryFile } from "./binary.js";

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
  exitCode: number; // 0 = clean/ok, 1 = blocking findings, 2 = error
}

export class GitveilScanner {
  /**
   * Executes a full Gitveil repository scan according to the provided options.
   */
  public async scan(options: ScanOptions = {}): Promise<ScanExecutionResult> {
    const startTime = Date.now();
    const rawTarget = options.targetPath || ".";
    const resolvedTarget = path.resolve(rawTarget);

    // Verify directory exists
    try {
      const stats = await fs.stat(resolvedTarget);
      if (!stats.isDirectory()) {
        throw new Error(`Target path is not a directory: ${resolvedTarget}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Cannot access target directory: ${msg}`);
    }

    // Load configuration if present in target directory
    const config: GitveilConfig = await loadConfig(resolvedTarget);

    // Determine thresholds and options
    const failOn: Severity | "never" =
      options.failOn ?? config.severityThreshold ?? "high";
    const maxFileSize =
      options.maxFileSize ?? config.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
    const includeIgnored = options.includeIgnored ?? config.includeIgnored ?? false;

    // Disabled rules from options or config
    const disabledRules = [
      ...(options.disabledRules || []),
      ...(config.disabledRules || [])
    ];

    // Baseline fingerprints
    const baselineFingerprints = await loadBaseline(
      resolvedTarget,
      options.baselinePath
    );

    // Allowlisted fingerprints from config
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
      // Staged mode: scan only git staged files
      const isGit = await isGitRepository(resolvedTarget);
      if (!isGit) {
        throw new Error(
          "No Git repository found. --staged can only be used inside a Git repository."
        );
      }

      const gitRoot = await getGitRoot(resolvedTarget);
      const stagedFiles = await getStagedFileList(gitRoot);

      for (const relPath of stagedFiles) {
        const fullPath = path.join(gitRoot, relPath);

        // Check if inside target directory if target is a subfolder
        const relativeToTarget = path.relative(resolvedTarget, fullPath);
        if (relativeToTarget.startsWith("..") && resolvedTarget !== gitRoot) {
          continue;
        }

        const normalizedRel = normalizePath(path.relative(resolvedTarget, fullPath));

        // Staged content from Git index
        const content = await getStagedFileContent(gitRoot, relPath);
        if (content === null) {
          // File was deleted in staged changes
          continue;
        }

        const buffer = Buffer.from(content, "utf8");
        if (buffer.length > maxFileSize) {
          filesIgnored++;
          continue;
        }

        // Check binary
        let isBinary = false;
        try {
          // If file exists on disk, check binary, or inspect first 1024 bytes of buffer
          const slice = buffer.subarray(0, 1024);
          if (slice.includes(0)) {
            isBinary = true;
          }
        } catch {
          isBinary = false;
        }

        if (isBinary) {
          binaryFilesSkipped++;
          continue;
        }

        itemsToScan.push({
          relativePath: normalizedRel,
          content,
          fileSize: buffer.length
        });
      }
    } else {
      // Standard full repository walk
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
          const content = await fs.readFile(file.absolutePath, "utf8");
          itemsToScan.push({
            relativePath: file.relativePath,
            content,
            fileSize: file.fileSize
          });
        } catch {
          // Could not read, continue
        }
      }
    }

    filesScanned = itemsToScan.length;

    // Load active rules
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

      for (const rule of activeRules) {
        let candidates: FindingCandidate[] = [];
        try {
          candidates = rule.scan(ruleContext);
        } catch {
          continue;
        }

        for (const candidate of candidates) {
          // Deterministic SHA-256 fingerprint
          const fingerprint = computeFingerprint(
            candidate.ruleId,
            item.relativePath,
            candidate.rawSecret,
            candidate.line
          );

          // Check allowlist and baseline
          if (allowlistSet.has(fingerprint) || baselineFingerprints.has(fingerprint)) {
            continue; // Suppressed by baseline or explicit allowlist
          }

          // Redaction: ensure raw secret NEVER persists in output
          const preview =
            candidate.category === "path"
              ? redactPath(candidate.rawSecret)
              : redactSecret(candidate.rawSecret);

          const findingId = fingerprint.slice(0, 10);

          const finding: Finding = {
            id: findingId,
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
            preview,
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
    }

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
