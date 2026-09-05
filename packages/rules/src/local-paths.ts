import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

// Windows paths (C:\Users\<username>\... or C:\\Users\\...), macOS (/Users/<username>/...), Linux (/home/<username>/...)
const LOCAL_PATH_REGEX =
  /(?:(?:[A-Za-z]:[\\/]+Users[\\/]+[a-zA-Z0-9._-]+|\/Users\/[a-zA-Z0-9._-]+|\/home\/[a-zA-Z0-9._-]+)[\\/][a-zA-Z0-9._\-\\/]+)/g;

const EXCLUDED_USERNAMES = new Set([
  "runner",
  "circleci",
  "travis",
  "root",
  "admin",
  "user",
  "username",
  "default",
  "github"
]);

export const localPathRule: ScanRule = {
  id: "local-path",
  name: "Local Machine User Path",
  category: "path",
  severity: "low",
  description: "Detected a local workstation path exposing a personal operating system username.",
  whyItMatters:
    "Hardcoded absolute workstation paths expose individual developer usernames, filesystem hierarchy, and break cross-machine portability.",
  remediation:
    "Replace absolute machine paths with relative paths (e.g. path.join(__dirname, ...)) or environment variables.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    context.lines.forEach((line, index) => {
      LOCAL_PATH_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = LOCAL_PATH_REGEX.exec(line)) !== null) {
        const fullPath = match[0];

        // Extract the username portion to verify it's not a generic CI/CD runner name
        const winMatch = fullPath.match(/[A-Za-z]:[\\/]+Users[\\/]+([^\\/]+)/i);
        const macMatch = fullPath.match(/\/Users\/([^\\/]+)/i);
        const linuxMatch = fullPath.match(/\/home\/([^\\/]+)/i);

        const username = (winMatch?.[1] || macMatch?.[1] || linuxMatch?.[1] || "").toLowerCase();

        if (username && !EXCLUDED_USERNAMES.has(username)) {
          candidates.push({
            ruleId: "local-path",
            ruleName: "Local Machine User Path",
            category: "path",
            severity: "low",
            message: "Local developer workstation directory path detected",
            line: index + 1,
            column: match.index + 1,
            rawSecret: fullPath,
            description: localPathRule.description,
            remediation: localPathRule.remediation
          });
        }
      }
    });

    return candidates;
  }
};
