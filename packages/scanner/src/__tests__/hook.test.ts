import fs from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { generatePreCommitHookScript } from "../index.js";
import { cli, createRepo, FAKE_TOKEN, git, LEAK, removeRepo } from "./repo.js";

const MARKER = /# BEGIN GITVEIL HOOK/g;

describe("commit hook", () => {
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

  it("never downloads anything or looks for gitveil outside the repository", () => {
    const script = generatePreCommitHookScript("high");
    expect(script).not.toMatch(/npx|npm|curl|wget|https?:|github:/);
    expect(script).not.toMatch(/command -v gitveil/);
    expect(script).toContain("$(git rev-parse --git-common-dir)/gitveil/gitveil.mjs");
  });

  it("stops a commit with a key, hides the key, and lets clean commits pass", async () => {
    expect((await cli(repo, "install")).code).toBe(0);

    const blocked = await commitFile("api.ts", LEAK);
    expect(blocked.code).not.toBe(0);
    expect(blocked.output).toContain("Gitveil stopped this commit");
    expect(blocked.output).not.toContain(FAKE_TOKEN);
    expect((await git(repo, "log", "--oneline")).code).not.toBe(0);

    const allowed = await commitFile("api.ts", "export const ok = true;\n");
    expect(allowed.code).toBe(0);
  });

  it("updates in place and removes itself completely", async () => {
    await cli(repo, "install");
    await cli(repo, "install", "--fail-on", "critical");
    const content = await fs.readFile(hookFile(), "utf8");
    expect(content.match(MARKER)).toHaveLength(1);
    expect(content).toContain("--fail-on critical");

    expect((await cli(repo, "uninstall")).code).toBe(0);
    await expect(fs.access(hookFile())).rejects.toThrow();
    await expect(fs.access(path.join(repo, ".git", "gitveil"))).rejects.toThrow();
  });

  it("runs before an existing hook that ends with exit 0 and keeps it intact", async () => {
    await write(".git/hooks/pre-commit", "#!/bin/sh\necho existing-hook\nexit 0\n");
    await cli(repo, "install");

    expect((await commitFile("api.ts", LEAK)).code).not.toBe(0);
    const allowed = await commitFile("api.ts", "export {};\n");
    expect(allowed.code).toBe(0);
    expect(allowed.output).toContain("existing-hook");

    await cli(repo, "uninstall");
    expect(await fs.readFile(hookFile(), "utf8")).toBe("#!/bin/sh\n\necho existing-hook\nexit 0\n");
  });
});
