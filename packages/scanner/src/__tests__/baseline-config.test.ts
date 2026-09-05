import { describe, expect, it, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { GitveilScanner, loadConfig, saveBaseline } from "../index.js";

describe("Baseline and Configuration Management", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-config-test-"));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {
      // Cleanup
    }
  });

  it("loads and validates valid gitveil.config.json", async () => {
    const configData = {
      severityThreshold: "medium",
      maxFileSize: 1048576,
      ignore: ["tests/fixtures/**"],
      disabledRules: ["personal-email"]
    };

    await fs.writeFile(
      path.join(tempDir, "gitveil.config.json"),
      JSON.stringify(configData, null, 2),
      "utf8"
    );

    const config = await loadConfig(tempDir);
    expect(config.severityThreshold).toBe("medium");
    expect(config.maxFileSize).toBe(1048576);
    expect(config.ignore).toEqual(["tests/fixtures/**"]);
    expect(config.disabledRules).toEqual(["personal-email"]);
  });

  it("throws error for invalid config severityThreshold", async () => {
    await fs.writeFile(
      path.join(tempDir, "gitveil.config.json"),
      JSON.stringify({ severityThreshold: "extreme_danger" }),
      "utf8"
    );

    await expect(loadConfig(tempDir)).rejects.toThrow("Invalid severityThreshold");
  });

  it("suppresses existing legacy findings when baseline is used", async () => {
    // Add legacy file with fake secret
    await fs.writeFile(
      path.join(tempDir, "legacy.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();

    // 1. Initial scan detects finding
    const initial = await scanner.scan({ targetPath: tempDir });
    expect(initial.report.findings.length).toBe(1);

    // 2. Save baseline
    await saveBaseline(tempDir, initial.report.findings);

    // 3. Re-scan: finding is suppressed by baseline
    const resAfterBaseline = await scanner.scan({ targetPath: tempDir });
    expect(resAfterBaseline.report.findings.length).toBe(0);
    expect(resAfterBaseline.exitCode).toBe(0);

    // 4. Introduce a brand new finding
    await fs.writeFile(
      path.join(tempDir, "new_code.ts"),
      `const ant = "sk-ant-api03-abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345678901234";\n`,
      "utf8"
    );

    const resWithNewSecret = await scanner.scan({ targetPath: tempDir });
    // Only the NEW secret is reported!
    expect(resWithNewSecret.report.findings.length).toBe(1);
    expect(resWithNewSecret.report.findings[0].ruleId).toBe("anthropic-api-key");
  });

  it("suppresses finding when fingerprint is in config allowlist", async () => {
    await fs.writeFile(
      path.join(tempDir, "token.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const initial = await scanner.scan({ targetPath: tempDir });
    const fingerprint = initial.report.findings[0].fingerprint;

    // Add fingerprint to config allowlist
    await fs.writeFile(
      path.join(tempDir, "gitveil.config.json"),
      JSON.stringify({ allowlist: [fingerprint] }, null, 2),
      "utf8"
    );

    const resAfterAllowlist = await scanner.scan({ targetPath: tempDir });
    expect(resAfterAllowlist.report.findings.length).toBe(0);
  });
});
