import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

const AWS_ACCESS_KEY_REGEX =
  /\b((?:AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16})\b/g;

const AWS_SECRET_KEY_REGEX =
  /(?:aws_secret_access_key|aws_sec_key|aws_secret)\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi;

export const awsCredentialsRule: ScanRule = {
  id: "aws-access-key",
  name: "AWS Credentials",
  category: "credential",
  severity: "high",
  description: "Detected an Amazon Web Services (AWS) Access Key ID or Secret Key.",
  whyItMatters:
    "AWS credentials can grant access to cloud infrastructure, databases, S3 buckets, and computing instances, potentially incurring massive costs or data exfiltration.",
  remediation:
    "Deactivate and delete the AWS access key in the AWS IAM console. Review AWS CloudTrail for unauthorized API calls and switch to IAM roles or AWS STS.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    context.lines.forEach((line, index) => {
      let match: RegExpExecArray | null;

      // Check for AWS Access Key ID
      AWS_ACCESS_KEY_REGEX.lastIndex = 0;
      while ((match = AWS_ACCESS_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "aws-access-key",
          ruleName: "AWS Credentials",
          category: "credential",
          severity: "high",
          message: "AWS Access Key ID detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: awsCredentialsRule.description,
          remediation: awsCredentialsRule.remediation
        });
      }

      // Check Secret Access Key
      AWS_SECRET_KEY_REGEX.lastIndex = 0;
      while ((match = AWS_SECRET_KEY_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "aws-access-key",
          ruleName: "AWS Credentials",
          category: "credential",
          severity: "critical",
          message: "AWS Secret Access Key assignment detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1],
          description: awsCredentialsRule.description,
          remediation: awsCredentialsRule.remediation
        });
      }
    });

    return candidates;
  }
};
