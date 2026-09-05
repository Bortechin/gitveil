import pc from "picocolors";
import { ALL_RULES } from "@gitveil/rules";
import { formatSeverity } from "../formatter.js";

export function handleListRules(): number {
  console.log(pc.bold(pc.cyan("\nGitveil Security Rules\n")));

  const padRule = 28;
  const padCat = 16;
  const padSev = 12;

  console.log(
    pc.bold("RULE".padEnd(padRule) + "CATEGORY".padEnd(padCat) + "SEVERITY".padEnd(padSev) + "DESCRIPTION")
  );
  console.log(pc.dim("─".repeat(80)));

  for (const rule of ALL_RULES) {
    const ruleCol = pc.cyan(rule.id.padEnd(padRule));
    const catCol = pc.dim(rule.category.padEnd(padCat));
    const sevCol =
      formatSeverity(rule.severity) + " ".repeat(Math.max(1, padSev - rule.severity.length));
    const desc = rule.name;

    console.log(`${ruleCol}${catCol}${sevCol}${desc}`);
  }

  console.log(pc.dim(`\nTotal rules: ${ALL_RULES.length}`));
  console.log(`Run ${pc.cyan("gitveil explain <rule-id>")} for remediation details.\n`);

  return 0;
}
