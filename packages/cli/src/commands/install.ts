import path from "node:path";
import { fileURLToPath } from "node:url";
import pc from "picocolors";
import {
  getGitRoot,
  installPreCommitHook,
  isGitRepository,
  isValidThreshold,
  VALID_THRESHOLDS
} from "@gitveil/scanner";

export interface InstallCommandOptions {
  failOn?: string;
}

export async function handleInstall(options: InstallCommandOptions = {}): Promise<number> {
  const cwd = process.cwd();
  const failOn = options.failOn ?? "high";

  if (!isValidThreshold(failOn)) {
    console.error(pc.red(`\nError: Unknown severity "${failOn}".`));
    console.error(`Use one of: ${VALID_THRESHOLDS.join(", ")}\n`);
    return 2;
  }

  if (!(await isGitRepository(cwd))) {
    console.error(pc.red("\nError: No Git repository found."));
    console.error("Go to the folder of your project and run the same command there.\n");
    return 2;
  }

  try {
    const { hookPath, updated } = await installPreCommitHook(await getGitRoot(cwd), {
      failOn,
      scannerSource: fileURLToPath(import.meta.url)
    });

    console.log(pc.bold(pc.cyan("\nGitveil is on guard")));
    console.log(`Hook: ${pc.dim(path.relative(cwd, hookPath) || hookPath)}`);
    console.log(
      pc.green(updated ? "✓ Added to your existing pre-commit hook." : "✓ Created the pre-commit hook.")
    );
    console.log(
      `\nEvery commit is now scanned on this computer. Commits with ${pc.bold(failOn)} or worse findings are stopped.\n`
    );
    return 0;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(pc.red(`\nFailed to install pre-commit hook: ${msg}\n`));
    return 2;
  }
}
