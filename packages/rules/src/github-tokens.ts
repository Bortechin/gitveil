import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

// GitHub Personal Access Tokens, OAuth, and Fine-Grained Tokens
const GITHUB_TOKEN_REGEX =
  /\b(?:gh[pousr]_[A-Za-z0-9_]{36,255}|github_pat_[A-Za-z0-9_]{82})\b/g;

export const githubTokenRule: ScanRule = {
  id: "github-token",
  name: "GitHub Access Token",
  category: "token",
  severity: "critical",
  description: "Detected a personal access token, fine-grained token, or OAuth token for GitHub.",
  whyItMatters:
    "GitHub tokens allow programmatic API access to repositories, workflows, and organizational assets according to the token scopes.",
  remediation:
    "Revoke the token immediately via GitHub Settings -> Developer settings -> Personal access tokens. Store credentials in environment variables or GitHub Secrets.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;
      GITHUB_TOKEN_REGEX.lastIndex = 0;

      while ((match = GITHUB_TOKEN_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "github-token",
          ruleName: "GitHub Access Token",
          category: "token",
          severity: "critical",
          message: "Active GitHub access token detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[0],
          description: githubTokenRule.description,
          remediation: githubTokenRule.remediation
        });
      }
    });

    return candidates;
  }
};
