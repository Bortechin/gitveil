import pc from "picocolors";
import { Finding, ScanReport, Severity } from "@gitveil/shared";

export function formatSeverity(severity: Severity): string {
  switch (severity) {
    case "critical":
      return pc.bold(pc.red("CRITICAL"));
    case "high":
      return pc.red("HIGH");
    case "medium":
      return pc.yellow("MEDIUM");
    case "low":
      return pc.cyan("LOW");
    case "info":
      return pc.dim("INFO");
  }
}

export function formatRiskStatus(score: number): string {
  if (score === 0) return pc.green("Clean (No findings)");
  if (score < 10) return pc.green("Clean (Low exposure)");
  if (score < 30) return pc.cyan("Low risk");
  if (score < 50) return pc.yellow("Moderate risk (Action recommended)");
  if (score < 75) return pc.red("High risk (Review & rotate credentials)");
  return pc.bold(pc.red("Critical risk (Immediate rotation required)"));
}

export function formatTerminalReport(
  report: ScanReport,
  options: { verbose?: boolean; quiet?: boolean } = {}
): string {
  const { summary, findings } = report;
  const lines: string[] = [];

  if (options.quiet) {
    lines.push(
      `Gitveil: ${summary.findings} findings, Risk Score: ${summary.riskScore}/100 (${summary.riskLevel})`
    );
    return lines.join("\n");
  }

  lines.push(pc.bold(pc.cyan("Gitveil")));
  lines.push(pc.dim("Scan before you push.\n"));

  lines.push(pc.green(`✓ ${summary.filesScanned} files scanned`));
  if (summary.filesIgnored > 0) {
    lines.push(pc.dim(`✓ ${summary.filesIgnored} files ignored`));
  }
  if (summary.binaryFilesSkipped > 0) {
    lines.push(pc.dim(`✓ ${summary.binaryFilesSkipped} binary files skipped`));
  }

  lines.push("");

  if (findings.length === 0) {
    lines.push(pc.green("No findings detected."));
    lines.push("");
    lines.push(pc.dim("────────────────────────"));
    lines.push(`Risk Score: ${pc.green(`${summary.riskScore} / 100`)}`);
    lines.push(`Status: ${formatRiskStatus(summary.riskScore)}`);
    lines.push(pc.dim(`Completed in ${summary.scanDurationMs}ms`));
    return lines.join("\n");
  }

  lines.push(pc.bold("Findings"));
  lines.push("");

  // Group findings by file or display sequentially
  for (const f of findings) {
    lines.push(`${formatSeverity(f.severity)}`);
    lines.push(`  ${pc.bold(f.file)}:${f.line}:${f.column}`);
    lines.push(`  ${f.message}`);
    if (f.preview) {
      lines.push(`  value: ${pc.yellow(f.preview)}`);
    }
    if (options.verbose) {
      lines.push(`  rule: ${pc.dim(f.ruleId)} [${f.category}]`);
      lines.push(`  fingerprint: ${pc.dim(f.fingerprint)}`);
      lines.push(`  remediation: ${pc.dim(f.remediation)}`);
    }
    lines.push("");
  }

  lines.push(pc.dim("────────────────────────"));
  lines.push("");

  const total = summary.findings;
  lines.push(`${total} finding${total === 1 ? "" : "s"}`);
  if (summary.countsBySeverity.critical > 0) {
    lines.push(pc.red(`${summary.countsBySeverity.critical} critical`));
  }
  if (summary.countsBySeverity.high > 0) {
    lines.push(pc.red(`${summary.countsBySeverity.high} high`));
  }
  if (summary.countsBySeverity.medium > 0) {
    lines.push(pc.yellow(`${summary.countsBySeverity.medium} medium`));
  }
  if (summary.countsBySeverity.low > 0) {
    lines.push(pc.cyan(`${summary.countsBySeverity.low} low`));
  }

  lines.push("");
  lines.push(`Risk Score: ${summary.riskScore} / 100`);
  lines.push(`Status: ${formatRiskStatus(summary.riskScore)}`);
  lines.push(pc.dim(`Completed in ${summary.scanDurationMs}ms`));

  return lines.join("\n");
}
