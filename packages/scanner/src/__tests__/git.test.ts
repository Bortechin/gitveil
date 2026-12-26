import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GitveilScanner, isGitRepository } from "../index.js";
import { createRepo, git, LEAK, removeRepo } from "./repo.js";

describe("staged scanning", () => {
  let repo: string;
  const scanStaged = () => new GitveilScanner().scan({ targetPath: repo, staged: true });
  const write = (name: string, content: string | Buffer) => fs.writeFile(path.join(repo, name), content);

  beforeEach(async () => {
    repo = await createRepo();
  });
  afterEach(() => removeRepo(repo));

  it("detects Git repositories accurately", async () => {
    expect(await isGitRepository(repo)).toBe(true);
    const plain = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-non-git-"));
    expect(await isGitRepository(plain)).toBe(false);
    await removeRepo(plain);
  });

  it("scans the staged version of a file, not the one on disk", async () => {
    await write("api.ts", LEAK);
    await git(repo, "add", "api.ts");
    await write("api.ts", 'const key = "CLEAN_VALUE";\n');

    const staged = await scanStaged();
    expect(staged.report.findings.map((f) => f.ruleId)).toEqual(["github-token"]);

    const onDisk = await new GitveilScanner().scan({ targetPath: repo });
    expect(onDisk.report.findings).toEqual([]);
  });

  it("scans files with Turkish letters and spaces in their names", async () => {
    await write("şifre ayarı.ts", LEAK);
    await write("ığüşöç.ts", LEAK);
    await git(repo, "add", "-A");

    const { report, exitCode } = await scanStaged();
    expect(report.summary.filesScanned).toBe(2);
    expect(report.findings.map((f) => f.file).sort()).toEqual(["ığüşöç.ts", "şifre ayarı.ts"].sort());
    expect(exitCode).toBe(1);
  });

  it("reads UTF-16 files written by Windows PowerShell", async () => {
    const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(LEAK, "utf16le")]);
    await write("windows.ts", utf16);
    await git(repo, "add", "-A");

    expect((await scanStaged()).report.findings).toHaveLength(1);
    expect((await new GitveilScanner().scan({ targetPath: repo })).report.findings).toHaveLength(1);
  });

  it("respects .gitveilignore but still scans force-added files from .gitignore", async () => {
    await write(".gitveilignore", "fixture.ts\n");
    await write(".gitignore", "local.ts\n");
    await write("fixture.ts", LEAK);
    await write("local.ts", LEAK);
    await git(repo, "add", "-f", "fixture.ts", "local.ts");

    const { report } = await scanStaged();
    expect(report.findings.map((f) => f.file)).toEqual(["local.ts"]);
  });

  it("skips submodules instead of failing", async () => {
    await git(repo, "update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},vendor/lib`);
    await write("ok.ts", "export {};\n");
    await git(repo, "add", "ok.ts");

    const { report } = await scanStaged();
    expect(report.summary.filesScanned).toBe(1);
  });
});
