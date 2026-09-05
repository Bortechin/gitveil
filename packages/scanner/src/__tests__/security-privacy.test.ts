import { describe, expect, it, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { GitveilScanner } from "../scanner.js";

describe("CRITICAL PRIVACY & SECURITY TEST", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-sec-test-"));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  });

  it("CRITICAL: raw secret value NEVER appears anywhere in JSON.stringify(result)", async () => {
    // A realistic looking fake secret key
    const RAW_FAKE_SECRET = "sk-proj-superSecretLiveToken998877665544332211AABBCCDDEEFF";

    const fixtureFile = path.join(tempDir, "config.ts");
    await fs.writeFile(
      fixtureFile,
      `export const OPENAI_API_KEY = "${RAW_FAKE_SECRET}";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const result = await scanner.scan({ targetPath: tempDir });

    // 1. Verify finding was actually detected
    expect(result.report.findings.length).toBeGreaterThanOrEqual(1);
    const finding = result.report.findings[0];
    expect(finding.ruleId).toBe("openai-api-key");

    // 2. Verify redacted preview is masked
    expect(finding.preview).toContain("••••");
    expect(finding.preview).not.toBe(RAW_FAKE_SECRET);

    // 3. Serialize entire execution result and scan report to JSON
    const serializedReport = JSON.stringify(result.report);
    const serializedResult = JSON.stringify(result);

    // 4. CRITICAL ASSERTION: Raw fake secret must NEVER appear anywhere in the output!
    expect(serializedReport.includes(RAW_FAKE_SECRET)).toBe(false);
    expect(serializedResult.includes(RAW_FAKE_SECRET)).toBe(false);

    // 5. Ensure finding object has no rawSecret field
    expect((finding as unknown as Record<string, unknown>).rawSecret).toBeUndefined();
  });
});
