import pc from "picocolors";
import { defaultRuleRegistry } from "@gitveil/rules";
import { formatSeverity } from "../formatter.js";

export function handleExplainRule(ruleId: string): number {
  const rule = defaultRuleRegistry.getRule(ruleId);

  if (!rule) {
    console.error(pc.red(`\nUnknown rule ID: "${ruleId}"`));
    console.error(`Run ${pc.cyan("gitveil rules")} to see available rule IDs.\n`);
    return 1;
  }

  console.log(pc.bold(pc.cyan(`\nGitveil Rule: ${rule.name} (${rule.id})\n`)));

  console.log(`${pc.bold("Category:")}    ${rule.category}`);
  console.log(`${pc.bold("Severity:")}    ${formatSeverity(rule.severity)}`);
  console.log(`${pc.bold("Description:")} ${rule.description}\n`);

  console.log(pc.bold("Why This Matters:"));
  console.log(rule.whyItMatters + "\n");

  console.log(pc.bold("Remediation:"));
  console.log(pc.yellow(rule.remediation) + "\n");

  return 0;
}
