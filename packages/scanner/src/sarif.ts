import { Finding, ScanReport, Severity, VERSION } from "@gitveil/shared";
import { ALL_RULES } from "@gitveil/rules";

export interface SarifOutput {
  $schema: string;
  version: string;
  runs: Array<{
    tool: {
      driver: {
        name: string;
        version: string;
        informationUri: string;
        rules: Array<{
          id: string;
          name: string;
          shortDescription: { text: string };
          fullDescription: { text: string };
          help: { text: string; markdown: string };
          defaultConfiguration: {
            level: "error" | "warning" | "note";
          };
          properties: {
            category: string;
            severity: Severity;
          };
        }>;
      };
    };
    results: Array<{
      ruleId: string;
      level: "error" | "warning" | "note";
      message: { text: string };
      locations: Array<{
        physicalLocation: {
          artifactLocation: { uri: string; uriBaseId: string };
          region: {
            startLine: number;
            startColumn: number;
            endLine?: number;
            endColumn?: number;
          };
        };
      }>;
      properties: {
        preview: string;
        fingerprint: string;
        remediation: string;
      };
    }>;
  }>;
}

function mapSeverityToSarifLevel(severity: Severity): "error" | "warning" | "note" {
  switch (severity) {
    case "critical":
    case "high":
      return "error";
    case "medium":
      return "warning";
    case "low":
    case "info":
    default:
      return "note";
  }
}

/**
 * Converts a Gitveil ScanReport into a standard SARIF 2.1.0 document.
 */
export function generateSarifReport(report: ScanReport): SarifOutput {
  const sarifRules = ALL_RULES.map((rule) => ({
    id: rule.id,
    name: rule.name,
    shortDescription: { text: rule.description },
    fullDescription: { text: `${rule.description} ${rule.whyItMatters}` },
    help: {
      text: rule.remediation,
      markdown: `**Why this matters:** ${rule.whyItMatters}\n\n**Remediation:** ${rule.remediation}`
    },
    defaultConfiguration: {
      level: mapSeverityToSarifLevel(rule.severity)
    },
    properties: {
      category: rule.category,
      severity: rule.severity
    }
  }));

  const results = report.findings.map((f: Finding) => ({
    ruleId: f.ruleId,
    level: mapSeverityToSarifLevel(f.severity),
    message: { text: f.message },
    locations: [
      {
        physicalLocation: {
          artifactLocation: {
            uri: f.file,
            uriBaseId: "%SRCROOT%"
          },
          region: {
            startLine: f.line,
            startColumn: f.column,
            ...(f.endLine ? { endLine: f.endLine } : {}),
            ...(f.endColumn ? { endColumn: f.endColumn } : {})
          }
        }
      }
    ],
    properties: {
      preview: f.preview,
      fingerprint: f.fingerprint,
      remediation: f.remediation
    }
  }));

  return {
    $schema:
      "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "Gitveil",
            version: VERSION,
            informationUri: "https://github.com/gitveil/gitveil",
            rules: sarifRules
          }
        },
        results
      }
    ]
  };
}
