export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type RiskLevel = "clean" | "low" | "moderate" | "high" | "critical";

export type RuleCategory =
  | "secret"
  | "token"
  | "private-key"
  | "env"
  | "credential"
  | "password"
  | "personal-data"
  | "path"
  | "config";

export interface Finding {
  id: string;
  ruleId: string;
  ruleName: string;
  category: RuleCategory;
  severity: Severity;
  message: string;
  file: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  preview: string;
  fingerprint: string;
  description: string;
  remediation: string;
}

export interface FindingCandidate {
  ruleId: string;
  ruleName: string;
  category: RuleCategory;
  severity: Severity;
  message: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  rawSecret: string; // Used internally for redaction and fingerprinting, then discarded
  contextSnippet?: string;
  description: string;
  remediation: string;
}

export interface ScanSummary {
  filesScanned: number;
  filesIgnored: number;
  binaryFilesSkipped: number;
  findings: number;
  countsBySeverity: Record<Severity, number>;
  riskScore: number;
  riskLevel: RiskLevel;
  scanDurationMs: number;
  stagedOnly: boolean;
  timestamp: string;
}

export interface ScanReport {
  version: string;
  scanner: {
    name: string;
    version: string;
  };
  summary: ScanSummary;
  findings: Finding[];
}

export interface GitveilConfig {
  severityThreshold?: Severity | "never";
  maxFileSize?: number;
  ignore?: string[];
  disabledRules?: string[];
  allowlist?: string[];
  includeIgnored?: boolean;
}

export interface BaselineData {
  version: string;
  createdAt: string;
  fingerprints: string[];
}
