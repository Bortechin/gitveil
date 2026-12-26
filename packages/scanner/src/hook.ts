import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { HOOK_MARKER_END, HOOK_MARKER_START, isPathInsideRoot } from "@gitveil/shared";

const execFileAsync = promisify(execFile);
const HOOK_BLOCK_REGEX = new RegExp(`${HOOK_MARKER_START}[\\s\\S]*?${HOOK_MARKER_END}`, "g");
const SHELL_SHEBANG_REGEX = /^#!.*\b(?:sh|bash|dash|zsh|ksh)\b/;

export interface HookPaths {
  hookPath: string;
  scannerPath: string;
}

export interface InstallHookOptions {
  scannerSource: string;
  failOn?: string;
}

async function resolveGitPath(gitRoot: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync("git", ["rev-parse", ...args], { cwd: gitRoot });
  return path.resolve(gitRoot, stdout.replace(/\r?\n$/, ""));
}

export async function resolveHookPaths(gitRoot: string): Promise<HookPaths> {
  const commonDir = await resolveGitPath(gitRoot, ["--git-common-dir"]);
  let hooksDir = await resolveGitPath(gitRoot, ["--git-path", "hooks"]);

  if (path.basename(hooksDir) === "_" && path.basename(path.dirname(hooksDir)) === ".husky") {
    hooksDir = path.dirname(hooksDir);
  }

  if (!isPathInsideRoot(hooksDir, commonDir) && !isPathInsideRoot(hooksDir, gitRoot)) {
    throw new Error(
      `core.hooksPath points to a folder shared with other repositories (${hooksDir}). Unset it for this repository first.`
    );
  }

  return {
    hookPath: path.join(hooksDir, "pre-commit"),
    scannerPath: path.join(commonDir, "gitveil", "gitveil.mjs")
  };
}

export function generatePreCommitHookScript(failOn: string = "high"): string {
  return `${HOOK_MARKER_START}
GITVEIL_SCANNER="$(git rev-parse --git-common-dir)/gitveil/gitveil.mjs"
if [ -f "$GITVEIL_SCANNER" ] && command -v node >/dev/null 2>&1; then
  if ! node "$GITVEIL_SCANNER" scan --staged --fail-on ${failOn}; then
    echo ""
    echo "Gitveil stopped this commit. Fix the findings above and commit again."
    exit 1
  fi
else
  echo "Gitveil is not set up on this computer, so this commit was NOT scanned."
fi
${HOOK_MARKER_END}`;
}

async function readIfExists(filePath: string): Promise<string | null> {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

function addHookBlock(existing: string, block: string): string {
  if (existing.includes(HOOK_MARKER_START)) {
    return existing.replace(HOOK_BLOCK_REGEX, () => block);
  }

  const firstLine = existing.split(/\r?\n/, 1)[0];
  if (!firstLine.startsWith("#!")) {
    return `#!/bin/sh\n\n${block}\n\n${existing.trim()}\n`;
  }
  if (!SHELL_SHEBANG_REGEX.test(firstLine)) {
    throw new Error(
      `The existing pre-commit hook is not a shell script (${firstLine}). Call Gitveil from that hook yourself.`
    );
  }
  return `${firstLine}\n\n${block}\n\n${existing.slice(firstLine.length).trim()}\n`;
}

export async function installPreCommitHook(
  gitRoot: string,
  options: InstallHookOptions
): Promise<HookPaths & { created: boolean; updated: boolean }> {
  const paths = await resolveHookPaths(gitRoot);
  const block = generatePreCommitHookScript(options.failOn);
  const existing = await readIfExists(paths.hookPath);
  const content = existing === null ? `#!/bin/sh\n\n${block}\n` : addHookBlock(existing, block);

  if (path.resolve(options.scannerSource) !== paths.scannerPath) {
    await fs.mkdir(path.dirname(paths.scannerPath), { recursive: true });
    await fs.copyFile(options.scannerSource, paths.scannerPath);
  }

  await fs.mkdir(path.dirname(paths.hookPath), { recursive: true });
  await fs.writeFile(paths.hookPath, content, "utf8");
  await fs.chmod(paths.hookPath, 0o755);

  return { ...paths, created: existing === null, updated: existing !== null };
}

export async function uninstallPreCommitHook(
  gitRoot: string
): Promise<{ uninstalled: boolean; removedCompletely: boolean }> {
  const { hookPath, scannerPath } = await resolveHookPaths(gitRoot);
  await fs.rm(scannerPath, { force: true });
  await fs.rmdir(path.dirname(scannerPath)).catch(() => {});

  const content = await readIfExists(hookPath);
  if (content === null || !content.includes(HOOK_MARKER_START)) {
    return { uninstalled: false, removedCompletely: false };
  }

  const remaining = content
    .replace(HOOK_BLOCK_REGEX, "")
    .replace(/(\r?\n){3,}/g, "\n\n")
    .trim();

  if (remaining === "" || remaining === "#!/bin/sh") {
    await fs.unlink(hookPath);
    return { uninstalled: true, removedCompletely: true };
  }

  await fs.writeFile(hookPath, `${remaining}\n`, "utf8");
  return { uninstalled: true, removedCompletely: false };
}
