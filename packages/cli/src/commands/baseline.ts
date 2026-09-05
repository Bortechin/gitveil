import path from "node:path";
import pc from "picocolors";
import { GitveilScanner, saveBaseline } from "@gitveil/scanner";

export interface BaselineCommandOptions {
  output?: string;
}

export async function handleBaseline(
  targetPath: string = ".",
  options: BaselineCommandOptions = {}
): Promise<number> {
  const resolvedTarget = path.resolve(targetPath);
  const scanner = new GitveilScanner();

  console.log(pc.cyan("\nScanning repository to generate baseline..."));

  try {
    const result = await scanner.scan({
      targetPath: resolvedTarget,
      includeIgnored: false
    });

    const baselineFilePath = await saveBaseline(
      resolvedTarget,
      result.report.findings,
      options.output
    );

    const count = result.report.findings.length;
    console.log(pc.green(`\n✓ Baseline generated with ${count} finding fingerprint(s).`));
    console.log(`Saved to: ${pc.bold(path.relative(process.cwd(), baselineFilePath) || baselineFilePath)}`);
    console.log(
      pc.dim(
        "\nSubsequent scans with this baseline will suppress existing legacy findings,\nallowing only newly introduced secrets to trigger alerts.\n"
      )
    );

    return 0;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(pc.red(`\nFailed to generate baseline: ${msg}\n`));
    return 2;
  }
}
