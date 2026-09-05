import {
  calculateShannonEntropy,
  FindingCandidate,
  getCharacterDiversity
} from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

// Secret-indicating assignment pattern
const SUSPICIOUS_ASSIGNMENT_REGEX =
  /(?:(?:api_?key|auth_?token|client_?secret|secret_?key|access_?token|private_?key|encryption_?key|signing_?key|secret)\s*[:=]\s*)(["'`])([^"'`\r\n]{20,128})\1/gi;

// UUID check to prevent false-flagging GUIDs
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Pure hex strings (e.g. git commit hashes or md5)
const PURE_HEX_REGEX = /^[0-9a-f]{32,64}$/i;

export const highEntropySecretRule: ScanRule = {
  id: "high-entropy-secret",
  name: "High Entropy Secret String",
  category: "secret",
  severity: "high",
  description: "Detected a high-entropy string in an authentication or secret assignment context.",
  whyItMatters:
    "High entropy strings assigned to security variable names usually represent unredacted API secrets, private encryption keys, or HMAC salts.",
  remediation:
    "Extract this secret into an environment variable or secure secrets manager and rotate the credential.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    // Skip lockfiles, documentation, or svg/asset files
    const lowerPath = context.relativePath.toLowerCase();
    if (
      lowerPath.endsWith(".svg") ||
      lowerPath.endsWith(".lock") ||
      lowerPath.endsWith(".md") ||
      lowerPath.endsWith(".min.js") ||
      lowerPath.endsWith(".min.css")
    ) {
      return candidates;
    }

    context.lines.forEach((line, index) => {
      // Skip lines with process.env references
      if (/process\.env\./i.test(line) || /config\./i.test(line)) {
        return;
      }

      SUSPICIOUS_ASSIGNMENT_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = SUSPICIOUS_ASSIGNMENT_REGEX.exec(line)) !== null) {
        const value = match[2];

        // Skip UUIDs
        if (UUID_REGEX.test(value)) {
          continue;
        }

        // Calculate entropy
        const entropy = calculateShannonEntropy(value);
        const diversity = getCharacterDiversity(value);

        // Require minimum entropy (4.2 bits per char) and good character diversity
        // A random alphanumeric token usually has entropy between 4.3 and 5.5
        const isHex = PURE_HEX_REGEX.test(value);
        const minEntropy = isHex ? 3.6 : 4.2;

        if (
          entropy >= minEntropy &&
          diversity.uniqueRatio >= 0.45 &&
          (diversity.hasDigits || diversity.hasSymbols) &&
          (diversity.hasUppercase || diversity.hasLowercase)
        ) {
          const quoteChar = match[1];
          const col = match.index + line.slice(match.index).indexOf(quoteChar) + 2;

          candidates.push({
            ruleId: "high-entropy-secret",
            ruleName: "High Entropy Secret String",
            category: "secret",
            severity: "high",
            message: `High entropy secret token detected (entropy: ${entropy.toFixed(2)})`,
            line: index + 1,
            column: col,
            rawSecret: value,
            description: highEntropySecretRule.description,
            remediation: highEntropySecretRule.remediation
          });
        }
      }
    });

    return candidates;
  }
};
