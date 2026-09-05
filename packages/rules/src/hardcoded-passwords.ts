import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

// Look for variable/key definitions with password-related identifiers
const PASSWORD_ASSIGNMENT_REGEX =
  /(?:["']?(?:password|passwd|pwd|passphrase|db_password|db_pass|secret_key|client_secret)["']?\s*(?::|=)\s*)(["'`])([^"'`\r\n]+)\1/gi;

const BENIGN_VALUES = new Set([
  "",
  "change_me",
  "changeme",
  "your_password",
  "your-password",
  "placeholder",
  "password",
  "pass",
  "admin",
  "root",
  "secret",
  "null",
  "undefined",
  "true",
  "false",
  "dummy",
  "example",
  "test",
  "123456",
  "string",
  "none",
  "xxxxxx"
]);

export const hardcodedPasswordRule: ScanRule = {
  id: "hardcoded-password",
  name: "Hardcoded Password or Secret Assignment",
  category: "password",
  severity: "high",
  description: "Detected a hardcoded password or credential assignment in source code.",
  whyItMatters:
    "Hardcoding secrets in source files compromises systems when code is committed to version control, copied across branches, or exposed in logs.",
  remediation:
    "Replace literal password values with runtime configuration or environment variable lookups (e.g. process.env.DB_PASSWORD).",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    // Skip example or template files
    const lowerPath = context.relativePath.toLowerCase();
    if (
      lowerPath.endsWith(".example") ||
      lowerPath.endsWith(".template") ||
      lowerPath.endsWith(".sample") ||
      lowerPath.includes("test") && lowerPath.includes("fixture")
    ) {
      // Still scan if not a benign fixture name
      if (lowerPath.includes("clean-demo")) return candidates;
    }

    context.lines.forEach((line, index) => {
      // Don't flag if line accesses process.env or os.environ
      if (
        /process\.env\./i.test(line) ||
        /os\.environ/i.test(line) ||
        /config\.(?:get|has)/i.test(line) ||
        /getenv\(/i.test(line) ||
        /env::var/i.test(line) ||
        /System\.getenv/i.test(line)
      ) {
        return;
      }

      PASSWORD_ASSIGNMENT_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = PASSWORD_ASSIGNMENT_REGEX.exec(line)) !== null) {
        const rawValue = match[2].trim();

        // Filter out empty or trivially short values
        if (rawValue.length < 6) {
          continue;
        }

        // Filter out template variables like ${PASSWORD} or {{password}} or <secret>
        if (
          (rawValue.startsWith("${") && rawValue.endsWith("}")) ||
          (rawValue.startsWith("{{") && rawValue.endsWith("}}")) ||
          (rawValue.startsWith("<") && rawValue.endsWith(">"))
        ) {
          continue;
        }

        // Filter out known benign placeholder values
        if (BENIGN_VALUES.has(rawValue.toLowerCase())) {
          continue;
        }

        const quoteChar = match[1];
        const matchCol = match.index + line.slice(match.index).indexOf(quoteChar) + 2;

        candidates.push({
          ruleId: "hardcoded-password",
          ruleName: "Hardcoded Password or Secret Assignment",
          category: "password",
          severity: "high",
          message: "Potential hardcoded password or credential assigned",
          line: index + 1,
          column: matchCol,
          rawSecret: rawValue,
          description: hardcodedPasswordRule.description,
          remediation: hardcodedPasswordRule.remediation
        });
      }
    });

    return candidates;
  }
};
