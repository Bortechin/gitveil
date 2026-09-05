import { FindingCandidate, RuleCategory, Severity } from "@gitveil/shared";

export interface RuleContext {
  filePath: string;
  relativePath: string;
  content: string;
  isStaged?: boolean;
  fileSize: number;
  lines: string[];
}

export interface ScanRule {
  id: string;
  name: string;
  category: RuleCategory;
  severity: Severity;
  description: string;
  whyItMatters: string;
  remediation: string;
  scan(context: RuleContext): FindingCandidate[];
}
