import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";
import path from "node:path";

const EMAIL_REGEX = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;

const EXCLUDED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "localhost",
  "domain.com",
  "sample.com",
  "w3.org",
  "schema.org",
  "github.com",
  "users.noreply.github.com",
  "noreply.github.com",
  "sentry.io",
  "npmjs.com",
  "yourdomain.com"
]);

const EXCLUDED_EXTENSIONS = new Set([".md", ".txt"]);

export const personalEmailRule: ScanRule = {
  id: "personal-email",
  name: "Personal Email Address",
  category: "personal-data",
  severity: "low",
  description: "Detected a personal email address exposed in repository source code.",
  whyItMatters:
    "Publishing personal email addresses in public repositories invites spam, phishing campaigns, and unsolicited reconnaissance.",
  remediation:
    "Replace personal email addresses with a generic contact alias (e.g. security@yourdomain.com) or remove them.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];
    const baseName = path.basename(context.relativePath).toLowerCase();

    // Skip license, changelog, or readme files where emails are common and public
    if (
      baseName.startsWith("license") ||
      baseName.startsWith("contributing") ||
      baseName.startsWith("changelog") ||
      baseName.startsWith("readme") ||
      baseName === "package.json"
    ) {
      return candidates;
    }

    context.lines.forEach((line, index) => {
      // Skip comment headers with standard public copyright notices
      if (/copyright.*all rights reserved/i.test(line)) {
        return;
      }

      EMAIL_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = EMAIL_REGEX.exec(line)) !== null) {
        const fullEmail = match[1];
        const domain = fullEmail.split("@")[1]?.toLowerCase();

        if (domain && !EXCLUDED_DOMAINS.has(domain) && !domain.endsWith(".example")) {
          candidates.push({
            ruleId: "personal-email",
            ruleName: "Personal Email Address",
            category: "personal-data",
            severity: "low",
            message: "Personal or individual email address detected in source code",
            line: index + 1,
            column: match.index + 1,
            rawSecret: fullEmail,
            description: personalEmailRule.description,
            remediation: personalEmailRule.remediation
          });
        }
      }
    });

    return candidates;
  }
};
