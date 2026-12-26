import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import {
  installPreCommitHook,
  isGitRepository,
  uninstallPreCommitHook,
  GitveilScanner
} from "../index.js";

const execFileAsync = promisify(execFile);

describe("Git Integration & Staged Scanning", () => {
  let tempRepo: string;

  beforeEach(async () => {
    tempRepo = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-git-test-"));
    await execFileAsync("git", ["init"], { cwd: tempRepo });
    await execFileAsync("git", ["config", "user.name", "Gitveil Test"], { cwd: tempRepo });
    await execFileAsync("git", ["config", "user.email", "test@gitveil.test"], {
      cwd: tempRepo
    });
  });

  afterEach(async () => {
    try {
      await fs.rm(tempRepo, { recursive: true, force: true });
    } catch {}
  });

  it("detects Git repositories accurately", async () => {
    expect(await isGitRepository(tempRepo)).toBe(true);
    const nonGitDir = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-non-git-"));
    expect(await isGitRepository(nonGitDir)).toBe(false);
    await fs.rm(nonGitDir, { recursive: true, force: true });
  });

  it("safely installs and uninstalls pre-commit hook", async () => {
    const installRes = await installPreCommitHook(tempRepo, "high");
    expect(installRes.created).toBe(true);

    const hookFile = path.join(tempRepo, ".git", "hooks", "pre-commit");
    const content = await fs.readFile(hookFile, "utf8");
    expect(content).toContain("# BEGIN GITVEIL HOOK");
    expect(content).toContain("gitveil scan --staged --fail-on high");

    const updateRes = await installPreCommitHook(tempRepo, "critical");
    expect(updateRes.updated).toBe(true);
    const updatedContent = await fs.readFile(hookFile, "utf8");
    const occurrences = (updatedContent.match(/# BEGIN GITVEIL HOOK/g) || []).length;
    expect(occurrences).toBe(1);
    expect(updatedContent).toContain("gitveil scan --staged --fail-on critical");

    const uninstallRes = await uninstallPreCommitHook(tempRepo);
    expect(uninstallRes.uninstalled).toBe(true);
  });

  it("scans staged content from Git index rather than unstaged working tree changes", async () => {
    const filePath = path.join(tempRepo, "api.ts");

    await fs.writeFile(
      filePath,
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );
    await execFileAsync("git", ["add", "api.ts"], { cwd: tempRepo });

    await fs.writeFile(filePath, `const key = "CLEAN_VALUE";\n`, "utf8");

    const scanner = new GitveilScanner();

    const stagedResult = await scanner.scan({ targetPath: tempRepo, staged: true });
    expect(stagedResult.report.findings.length).toBe(1);
    expect(stagedResult.report.findings[0].ruleId).toBe("github-token");

    const workingTreeResult = await scanner.scan({ targetPath: tempRepo, staged: false });
    expect(workingTreeResult.report.findings.length).toBe(0);
  });
});
