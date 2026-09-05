import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { HOOK_MARKER_END, HOOK_MARKER_START, normalizePath } from "@gitveil/shared";

const execFileAsync = promisify(execFile);

export interface GitStagedFile {
  relativePath: string;
  content: string;
  fileSize: number;
}

/**
 * Checks whether the given directory is inside a Git repository.
 */
export async function isGitRepository(dir: string): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync(
      "git",
      ["rev-parse", "--is-inside-work-tree"],
      { cwd: dir }
    );
    return stdout.trim() === "true";
  } catch {
    return false;
  }
}

/**
 * Resolves the top-level root directory of the current Git repository.
 */
export async function getGitRoot(dir: string): Promise<string> {
  const { stdout } = await execFileAsync("git", ["rev-parse", "--show-toplevel"], {
    cwd: dir
  });
  return stdout.trim();
}

/**
 * Retrieves list of staged files in the Git index (added, copied, modified, renamed, typechanged).
 */
export async function getStagedFileList(gitRoot: string): Promise<string[]> {
  try {
    const { stdout } = await execFileAsync(
      "git",
      ["diff", "--name-only", "--cached", "--diff-filter=ACMRT"],
      { cwd: gitRoot }
    );

    return stdout
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => normalizePath(line));
  } catch {
    return [];
  }
}

/**
 * Retrieves the staged file content directly from the Git index using git show :<path>.
 * This ensures that working directory uncommitted edits do not pollute staged scans.
 */
export async function getStagedFileContent(
  gitRoot: string,
  relativePath: string
): Promise<string | null> {
  try {
    // Git expects POSIX-style relative path in index query
    const indexQuery = `:${normalizePath(relativePath)}`;
    const { stdout } = await execFileAsync("git", ["show", indexQuery], {
      cwd: gitRoot,
      maxBuffer: 10 * 1024 * 1024
    });
    return stdout;
  } catch {
    return null;
  }
}

/**
 * Generates the Git pre-commit hook shell script content.
 */
export function generatePreCommitHookScript(failOnSeverity: string = "high"): string {
  return `${HOOK_MARKER_START}
# Gitveil Pre-Commit Security Hook
# Scan staged files before pushing or committing to prevent secret leaks.
if command -v gitveil >/dev/null 2>&1; then
  gitveil scan --staged --fail-on ${failOnSeverity}
elif command -v npx >/dev/null 2>&1; then
  npx --yes gitveil scan --staged --fail-on ${failOnSeverity}
else
  echo "[Gitveil] gitveil command not found in PATH; skipping pre-commit scan."
fi

EXIT_CODE=$?
if [ $EXIT_CODE -ne 0 ]; then
  echo ""
  echo "Gitveil blocked this commit."
  echo "High-risk findings detected in staged files."
  echo "Run: gitveil scan --staged"
  exit $EXIT_CODE
fi
${HOOK_MARKER_END}`;
}

/**
 * Installs or updates the Git pre-commit hook safely without clobbering existing hooks.
 */
export async function installPreCommitHook(
  gitRoot: string,
  failOnSeverity: string = "high"
): Promise<{ hookPath: string; created: boolean; updated: boolean }> {
  const hooksDir = path.join(gitRoot, ".git", "hooks");
  await fs.mkdir(hooksDir, { recursive: true });

  const hookPath = path.join(hooksDir, "pre-commit");
  const newGitveilBlock = generatePreCommitHookScript(failOnSeverity);

  let existingContent = "";
  let fileExisted = false;

  try {
    existingContent = await fs.readFile(hookPath, "utf8");
    fileExisted = true;
  } catch {
    fileExisted = false;
  }

  let finalContent: string;

  if (fileExisted && existingContent.includes(HOOK_MARKER_START)) {
    // Replace existing Gitveil hook block
    const regex = new RegExp(
      `${HOOK_MARKER_START}[\\s\\S]*?${HOOK_MARKER_END}`,
      "g"
    );
    finalContent = existingContent.replace(regex, newGitveilBlock);
  } else if (fileExisted) {
    // Append to existing hook
    const shebang = existingContent.startsWith("#!") ? "" : "#!/bin/sh\n\n";
    finalContent = `${shebang}${existingContent.trim()}\n\n${newGitveilBlock}\n`;
  } else {
    // Create new hook file
    finalContent = `#!/bin/sh\n\n${newGitveilBlock}\n`;
  }

  await fs.writeFile(hookPath, finalContent, { mode: 0o755 });

  return {
    hookPath,
    created: !fileExisted,
    updated: fileExisted
  };
}

/**
 * Uninstalls the Git pre-commit hook safely, preserving any non-Gitveil logic.
 */
export async function uninstallPreCommitHook(
  gitRoot: string
): Promise<{ uninstalled: boolean; removedCompletely: boolean }> {
  const hookPath = path.join(gitRoot, ".git", "hooks", "pre-commit");

  try {
    const content = await fs.readFile(hookPath, "utf8");

    if (!content.includes(HOOK_MARKER_START)) {
      return { uninstalled: false, removedCompletely: false };
    }

    const regex = new RegExp(
      `\\r?\\n?${HOOK_MARKER_START}[\\s\\S]*?${HOOK_MARKER_END}\\r?\\n?`,
      "g"
    );
    const cleaned = content.replace(regex, "").trim();

    // Check if remaining content is trivial
    if (cleaned.length === 0 || cleaned === "#!/bin/sh") {
      await fs.unlink(hookPath);
      return { uninstalled: true, removedCompletely: true };
    } else {
      await fs.writeFile(hookPath, cleaned + "\n", { mode: 0o755 });
      return { uninstalled: true, removedCompletely: false };
    }
  } catch {
    return { uninstalled: false, removedCompletely: false };
  }
}
