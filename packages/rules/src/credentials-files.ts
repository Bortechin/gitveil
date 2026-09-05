import { FindingCandidate, Severity } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";
import path from "node:path";

const RISKY_FILE_NAMES = new Set([
  "credentials.json",
  "service-account.json",
  "serviceaccountkey.json",
  "serviceaccount.json",
  "id_rsa",
  "id_ed25519",
  "id_ecdsa",
  "id_dsa",
  "secrets.yml",
  "secrets.yaml",
  "database.yml",
  "config.private.json",
  "master.key"
]);

const RISKY_EXTENSIONS = new Set([".key", ".pem", ".p12", ".pfx", ".pkcs12", ".keystore"]);

export const credentialFileRule: ScanRule = {
  id: "credential-file",
  name: "Sensitive Credential or Key File",
  category: "credential",
  severity: "high",
  description: "Detected a tracked credential or private key file in the repository.",
  whyItMatters:
    "Credential files and keystores contain high-privilege keys, certificates, or database connection strings that should never be placed in source control.",
  remediation:
    "Remove this file from Git tracking immediately. Store keys in a secret management system (e.g. AWS Secrets Manager, HashiCorp Vault) or load them at runtime.",
  scan(context: RuleContext): FindingCandidate[] {
    const fileName = path.basename(context.relativePath).toLowerCase();
    const ext = path.extname(context.relativePath).toLowerCase();

    // Skip example files
    if (fileName.endsWith(".example") || fileName.endsWith(".template")) {
      return [];
    }

    let isMatch = false;
    let severity: Severity = "high";

    if (RISKY_FILE_NAMES.has(fileName)) {
      isMatch = true;
      if (fileName.startsWith("id_") || fileName.endsWith(".key")) {
        severity = "critical";
      }
    } else if (RISKY_EXTENSIONS.has(ext)) {
      isMatch = true;
      if (ext === ".key" || ext === ".pem" || ext === ".p12") {
        severity = "critical";
      }
    }

    if (isMatch) {
      return [
        {
          ruleId: "credential-file",
          ruleName: "Sensitive Credential or Key File",
          category: "credential",
          severity,
          message: `Sensitive credential or cryptographic file detected: ${path.basename(context.relativePath)}`,
          line: 1,
          column: 1,
          rawSecret: fileName,
          description: credentialFileRule.description,
          remediation: credentialFileRule.remediation
        }
      ];
    }

    return [];
  }
};
