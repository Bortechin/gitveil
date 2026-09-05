import pc from "picocolors";
import { getGitRoot, isGitRepository, uninstallPreCommitHook } from "@gitveil/scanner";

export async function handleUninstall(): Promise<number> {
  const cwd = process.cwd();
  const isGit = await isGitRepository(cwd);

  if (!isGit) {
    console.error(pc.red("\nError: No Git repository found.\n"));
    return 2;
  }

  try {
    const gitRoot = await getGitRoot(cwd);
    const result = await uninstallPreCommitHook(gitRoot);

    if (result.uninstalled) {
      console.log(pc.bold(pc.cyan("\nGitveil Pre-Commit Hook Uninstalled")));
      if (result.removedCompletely) {
        console.log(pc.green("✓ Successfully removed pre-commit hook file.\n"));
      } else {
        console.log(pc.green("✓ Successfully removed Gitveil block from pre-commit hook.\n"));
      }
      return 0;
    } else {
      console.log(pc.yellow("\nNo Gitveil pre-commit hook found in this repository.\n"));
      return 0;
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(pc.red(`\nFailed to uninstall pre-commit hook: ${msg}\n`));
    return 2;
  }
}
