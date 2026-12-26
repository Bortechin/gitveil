import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const FAKE_TOKEN = "ghp_111122223333444455556666777788889999";
export const LEAK = `const key = "${FAKE_TOKEN}";\n`;
export const BUNDLE = path.resolve(__dirname, "../../../../bin/gitveil.mjs");

export interface CommandResult {
  code: number;
  output: string;
}

export async function run(cwd: string, file: string, args: string[]): Promise<CommandResult> {
  try {
    const { stdout, stderr } = await execFileAsync(file, args, { cwd });
    return { code: 0, output: stdout + stderr };
  } catch (err: unknown) {
    const failed = err as { code?: number; stdout?: string; stderr?: string };
    return { code: failed.code ?? -1, output: `${failed.stdout ?? ""}${failed.stderr ?? ""}` };
  }
}

export const git = (cwd: string, ...args: string[]) => run(cwd, "git", args);
export const cli = (cwd: string, ...args: string[]) => run(cwd, process.execPath, [BUNDLE, ...args]);

export async function createRepo(): Promise<string> {
  const dir = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-test-")));
  await git(dir, "init", "-q");
  await fs.appendFile(
    path.join(dir, ".git", "config"),
    "[user]\n\tname = Gitveil Test\n\temail = test@example.com\n[commit]\n\tgpgsign = false\n"
  );
  return dir;
}

export async function removeRepo(dir: string): Promise<void> {
  await fs.rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
