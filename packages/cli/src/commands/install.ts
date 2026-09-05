import path from "node:path";
import pc from "picocolors";
import { getGitRoot, installPreCommitHook, isGitRepository } from "@gitveil/scanner";

export interface InstallCommandOptions {
  failOn?: string;
}

export async function handleInstall(options: InstallCommandOptions = {}): Promise<number> {
  const cwd = process.cwd();
  const isGit = await isGitRepository(cwd);

  if (!isGit) {
    console.error(pc.red("\nError: No Git repository found."));
    console.error("Run Gitveil install inside a Git repository:\n");
    console.error(`  ${pc.cyan("cd /path/to/repo && gitveil install")}\n`);
    return 2;
  }

  try {
    const gitRoot = await getGitRoot(cwd);
    const failOn = options.failOn || "high";
    const res = await installPreCommitHook(gitRoot, failOn);

    console.log(pc.bold(pc.cyan("\nGitveil Pre-Commit Hook Installed")));
    console.log(`Hook path: ${pc.dim(path.relative(cwd, res.hookPath) || res.hookPath)}`);
    console.log(
      res.updated
        ? pc.green("✓ Updated existing pre-commit hook with Gitveil integration.")
        : pc.green("✓ Created new pre-commit hook.")
    );
    console.log(`\nStaged commits will now be scanned (blocking threshold: ${pc.bold(failOn)}).\n`);
    return 0;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(pc.red(`\nFailed to install pre-commit hook: ${msg}\n`));
    return 2;
  }
}
