import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { normalizePath } from "@gitveil/shared";

const execFileAsync = promisify(execFile);
const MAX_GIT_OUTPUT = 64 * 1024 * 1024;

export async function isGitRepository(dir: string): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync("git", ["rev-parse", "--is-inside-work-tree"], {
      cwd: dir
    });
    return stdout.trim() === "true";
  } catch {
    return false;
  }
}

export async function getGitRoot(dir: string): Promise<string> {
  const { stdout } = await execFileAsync("git", ["rev-parse", "--show-toplevel"], { cwd: dir });
  return stdout.replace(/\r?\n$/, "");
}

export async function getStagedFileList(gitRoot: string): Promise<string[]> {
  const { stdout } = await execFileAsync(
    "git",
    ["diff", "--name-only", "-z", "--cached", "--ignore-submodules", "--diff-filter=ACMRT"],
    { cwd: gitRoot, maxBuffer: MAX_GIT_OUTPUT }
  );

  return stdout.split("\0").filter(Boolean).map(normalizePath);
}

export async function getStagedFileContent(
  gitRoot: string,
  relativePath: string
): Promise<Buffer | null> {
  try {
    const { stdout } = await execFileAsync("git", ["show", `:${normalizePath(relativePath)}`], {
      cwd: gitRoot,
      encoding: "buffer",
      maxBuffer: MAX_GIT_OUTPUT
    });
    return stdout;
  } catch {
    return null;
  }
}
