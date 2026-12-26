import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cli, createRepo, git, LEAK, removeRepo } from "./repo.js";

const MARKER = /# BEGIN GITVEIL HOOK/g;

describe("commit hook in unusual setups", () => {
  let repo: string;
  const hookFile = () => path.join(repo, ".git", "hooks", "pre-commit");
  const write = async (name: string, content: string) => {
    await fs.mkdir(path.dirname(path.join(repo, name)), { recursive: true });
    await fs.writeFile(path.join(repo, name), content);
  };
  const commitFile = async (name: string, content: string, cwd = repo) => {
    await fs.writeFile(path.join(cwd, name), content);
    await git(cwd, "add", name);
    return git(cwd, "commit", "-m", "test");
  };

  beforeEach(async () => {
    repo = await createRepo();
  });
  afterEach(() => removeRepo(repo));

  it("refuses to break a hook written in another language", async () => {
    const original = "#!/usr/bin/env python3\nprint('hi')\n";
    await write(".git/hooks/pre-commit", original);
    const result = await cli(repo, "install");
    expect(result.code).toBe(2);
    expect(await fs.readFile(hookFile(), "utf8")).toBe(original);
  });

  it("writes to .husky/pre-commit when the repository uses Husky", async () => {
    await write(".husky/_/pre-commit", '#!/usr/bin/env sh\nsh -e "$(dirname "$0")/../pre-commit"\n');
    await fs.chmod(path.join(repo, ".husky/_/pre-commit"), 0o755);
    await write(".husky/pre-commit", "echo husky-task\n");
    await git(repo, "config", "core.hooksPath", ".husky/_");

    expect((await cli(repo, "install")).code).toBe(0);
    expect(await fs.readFile(path.join(repo, ".husky/pre-commit"), "utf8")).toMatch(MARKER);
    expect((await commitFile("api.ts", LEAK)).code).not.toBe(0);
    expect((await commitFile("api.ts", "export {};\n")).output).toContain("husky-task");
  });

  it("refuses a hooks folder shared with other repositories", async () => {
    const shared = path.join(path.dirname(repo), `${path.basename(repo)}-shared`);
    await git(repo, "config", "core.hooksPath", shared.replace(/\\/g, "/"));
    const result = await cli(repo, "install");
    expect(result.code).toBe(2);
    await expect(fs.access(shared)).rejects.toThrow();
  });

  it("protects linked worktrees", async () => {
    await git(repo, "commit", "--allow-empty", "-m", "first");
    const linked = path.join(repo, "linked");
    await git(repo, "worktree", "add", "-q", linked);
    expect((await cli(linked, "install")).code).toBe(0);
    expect((await commitFile("api.ts", LEAK, linked)).code).not.toBe(0);
    expect((await commitFile("root.ts", LEAK)).code).not.toBe(0);
  });

  it("says so when the scanner copy is missing", async () => {
    await cli(repo, "install");
    await fs.rm(path.join(repo, ".git", "gitveil"), { recursive: true });
    const result = await commitFile("api.ts", "export {};\n");
    expect(result.output).toContain("NOT scanned");
  });
});
