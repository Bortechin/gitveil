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

export async function getGitRoot(dir: string): Promise<string> {
  const { stdout } = await execFileAsync("git", ["rev-parse", "--show-toplevel"], {
    cwd: dir
  });
  return stdout.trim();
}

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

export async function getStagedFileContent(
  gitRoot: string,
  relativePath: string
): Promise<string | null> {
  try {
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
    const regex = new RegExp(
      `${HOOK_MARKER_START}[\\s\\S]*?${HOOK_MARKER_END}`,
      "g"
    );
    finalContent = existingContent.replace(regex, newGitveilBlock);
  } else if (fileExisted) {
    const shebang = existingContent.startsWith("#!") ? "" : "#!/bin/sh\n\n";
    finalContent = `${shebang}${existingContent.trim()}\n\n${newGitveilBlock}\n`;
  } else {
    finalContent = `#!/bin/sh\n\n${newGitveilBlock}\n`;
  }

  await fs.writeFile(hookPath, finalContent, { mode: 0o755 });

  return {
    hookPath,
    created: !fileExisted,
    updated: fileExisted
  };
}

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
