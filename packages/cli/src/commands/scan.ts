import fs from "node:fs/promises";
import path from "node:path";
import { GitveilScanner, generateSarifReport } from "@gitveil/scanner";
import { Severity } from "@gitveil/shared";
import { formatTerminalReport } from "../formatter.js";

export interface ScanCommandOptions {
  staged?: boolean;
  json?: boolean;
  output?: string;
  format?: "terminal" | "json" | "sarif";
  failOn?: Severity | "never";
  verbose?: boolean;
  quiet?: boolean;
  includeIgnored?: boolean;
  baseline?: string;
}

export async function handleScan(
  targetPath: string = ".",
  options: ScanCommandOptions = {}
): Promise<number> {
  const scanner = new GitveilScanner();

  try {
    if (options.format && !["terminal", "json", "sarif"].includes(options.format)) {
      throw new Error(`Unknown format "${options.format}". Use one of: terminal, json, sarif`);
    }

    const result = await scanner.scan({
      targetPath,
      staged: options.staged,
      failOn: options.failOn,
      includeIgnored: options.includeIgnored,
      baselinePath: options.baseline,
      verbose: options.verbose
    });

    const isJsonOutput = options.json || options.format === "json";
    const isSarifOutput = options.format === "sarif";

    if (isSarifOutput && !options.output) {
      const sarif = generateSarifReport(result.report);
      process.stdout.write(JSON.stringify(sarif, null, 2) + "\n");
    } else if (isJsonOutput && !options.output) {
      process.stdout.write(JSON.stringify(result.report, null, 2) + "\n");
    } else {
      const formatted = formatTerminalReport(result.report, {
        verbose: options.verbose,
        quiet: options.quiet
      });
      console.log(formatted);
    }

    if (options.output) {
      const outputPath = path.resolve(options.output);
      const isSarifFile =
        isSarifOutput || outputPath.endsWith(".sarif") || outputPath.endsWith(".sarif.json");

      let contentToWrite: string;
      if (isSarifFile) {
        const sarif = generateSarifReport(result.report);
        contentToWrite = JSON.stringify(sarif, null, 2);
      } else {
        contentToWrite = JSON.stringify(result.report, null, 2);
      }

      await fs.writeFile(outputPath, contentToWrite + "\n", "utf8");
      if (!options.quiet && !isJsonOutput && !isSarifOutput) {
        console.log(`\nReport written to: ${outputPath}`);
      }
    }

    return result.exitCode;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`\nError: ${msg}\n`);
    return 2;
  }
}
