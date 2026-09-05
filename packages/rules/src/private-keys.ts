import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

const PRIVATE_KEY_REGEX = /-----BEGIN (?:[A-Z0-9_-]+ )?PRIVATE KEY-----/g;

export const privateKeyRule: ScanRule = {
  id: "private-key",
  name: "Private Key",
  category: "private-key",
  severity: "critical",
  description: "Detected an unencrypted private cryptographic key block.",
  whyItMatters:
    "Private cryptographic keys grant full control over TLS certificates, SSH access, or code signing identities. If pushed to a public repository, compromise is immediate.",
  remediation:
    "Remove this private key from your code and repository history immediately. Revoke and rotate the associated key pair or certificate on the receiving services.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      PRIVATE_KEY_REGEX.lastIndex = 0;

      while ((match = PRIVATE_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "private-key",
          ruleName: "Private Key",
          category: "private-key",
          severity: "critical",
          message: "Unencrypted private cryptographic key block detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[0],
          description: privateKeyRule.description,
          remediation: privateKeyRule.remediation
        });
      }
    });

    return candidates;
  }
};
