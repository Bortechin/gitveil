import { describe, expect, it, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { GitveilScanner } from "../scanner.js";

describe("Symlink Traversal Safety", () => {
  let tempRoot: string;
  let outsideDir: string;

  beforeEach(async () => {
    tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-symlink-root-"));
    outsideDir = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-symlink-out-"));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempRoot, { recursive: true, force: true });
      await fs.rm(outsideDir, { recursive: true, force: true });
    } catch {
      // Cleanup
    }
  });

  it("safely skips symlinks that point outside the repository root", async () => {
    // Put a fake secret outside the repository root
    const outsideSecretFile = path.join(outsideDir, "external_secret.txt");
    await fs.writeFile(
      outsideSecretFile,
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    // Create a symlink inside the repository pointing outside
    const linkPath = path.join(tempRoot, "symlink_outside");
    try {
      await fs.symlink(outsideSecretFile, linkPath);
    } catch {
      // Windows without developer mode may disallow symlink creation for non-admin
      // If symlink creation fails due to OS permissions, skip gracefully
      return;
    }

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempRoot });

    // The outside secret must NOT be scanned or leaked into findings
    expect(res.report.findings.length).toBe(0);
    expect(res.report.summary.filesIgnored).toBeGreaterThanOrEqual(1);
  });
});
