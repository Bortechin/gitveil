import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";
import path from "node:path";

const SENSITIVE_ENV_PATTERN = /^\.env(?:\.(?:local|prod|production|staging|dev|development|secret))?$/i;
const SAFE_ENV_SUFFIXES = [".example", ".sample", ".template", ".dist", ".default"];

export const envFileRule: ScanRule = {
  id: "env-file",
  name: "Sensitive Environment File",
  category: "env",
  severity: "medium",
  description: "Detected a tracked or staged environment file containing application secrets.",
  whyItMatters:
    "Environment files frequently hold live database credentials, encryption salts, and 3rd-party API tokens. Committing them exposes all local configuration.",
  remediation:
    "Add .env and related sensitive files to .gitignore. Provide a sanitized .env.example with dummy variables for contributors.",
  scan(context: RuleContext): FindingCandidate[] {
    const fileName = path.basename(context.relativePath);

    // Check if it is an example/template file
    for (const safeSuffix of SAFE_ENV_SUFFIXES) {
      if (fileName.toLowerCase().endsWith(safeSuffix)) {
        return [];
      }
    }

    if (SENSITIVE_ENV_PATTERN.test(fileName)) {
      return [
        {
          ruleId: "env-file",
          ruleName: "Sensitive Environment File",
          category: "env",
          severity: "medium",
          message: `Sensitive environment configuration file detected: ${fileName}`,
          line: 1,
          column: 1,
          rawSecret: fileName,
          description: envFileRule.description,
          remediation: envFileRule.remediation
        }
      ];
    }

    return [];
  }
};
