import { Command } from "commander";
import { VERSION, Severity } from "@gitveil/shared";
import { handleScan } from "./commands/scan.js";
import { handleInstall } from "./commands/install.js";
import { handleUninstall } from "./commands/uninstall.js";
import { handleListRules } from "./commands/rules.js";
import { handleExplainRule } from "./commands/explain.js";
import { handleBaseline } from "./commands/baseline.js";
import { handleAllow } from "./commands/allow.js";

export function createCli(): Command {
  const program = new Command();

  program
    .name("gitveil")
    .description("Gitveil — Scan before you push. Catch what shouldn't leave your machine.")
    .version(VERSION, "-V, --version", "Output the current version of Gitveil");

  program
    .command("scan [path]")
    .description("Scan a directory or Git staged files for secrets and privacy leaks")
    .option("-s, --staged", "Scan only files staged in the Git index (recommended for pre-commit)")
    .option("-j, --json", "Output machine-readable JSON report to stdout")
    .option("-o, --output <file>", "Write report to a specified file (JSON or SARIF)")
    .option("-f, --format <format>", "Output format: terminal, json, or sarif", "terminal")
    .option(
      "--fail-on <severity>",
      "Fail exit code threshold: critical, high, medium, low, never (default: high)"
    )
    .option("-v, --verbose", "Display verbose finding details including fingerprints")
    .option("-q, --quiet", "Quiet mode: print summary and exit code only")
    .option("--include-ignored", "Include files that match .gitignore / .gitveilignore")
    .option("--baseline <file>", "Path to custom baseline JSON file")
    .action(async (targetPath = ".", options) => {
      const exitCode = await handleScan(targetPath, {
        staged: options.staged,
        json: options.json,
        output: options.output,
        format: options.format as "terminal" | "json" | "sarif",
        failOn: options.failOn as Severity | "never",
        verbose: options.verbose,
        quiet: options.quiet,
        includeIgnored: options.includeIgnored,
        baseline: options.baseline
      });
      process.exitCode = exitCode;
    });

  program
    .command("install")
    .description("Scan every commit in this repository before it is made")
    .option("--fail-on <severity>", "Severity that stops a commit", "high")
    .action(async (options) => {
      const exitCode = await handleInstall(options);
      process.exitCode = exitCode;
    });

  program
    .command("uninstall")
    .description("Safely remove Gitveil pre-commit hook")
    .action(async () => {
      const exitCode = await handleUninstall();
      process.exitCode = exitCode;
    });

  program
    .command("rules")
    .description("List all available detection rules and their default severity")
    .action(() => {
      const exitCode = handleListRules();
      process.exitCode = exitCode;
    });

  program
    .command("explain <rule-id>")
    .description("Explain a rule in depth with remediation and security context")
    .action((ruleId) => {
      const exitCode = handleExplainRule(ruleId);
      process.exitCode = exitCode;
    });

  program
    .command("baseline [path]")
    .description("Generate .gitveil-baseline.json to suppress existing repository findings")
    .option("-o, --output <file>", "Path to output baseline file")
    .action(async (targetPath = ".", options) => {
      const exitCode = await handleBaseline(targetPath, options);
      process.exitCode = exitCode;
    });

  program
    .command("allow <fingerprint>")
    .description("Add a finding fingerprint to gitveil.config.json allowlist")
    .action(async (fingerprint) => {
      const exitCode = await handleAllow(fingerprint);
      process.exitCode = exitCode;
    });

  return program;
}

export async function runCli(argv: string[] = process.argv): Promise<void> {
  const program = createCli();
  await program.parseAsync(argv);
}
