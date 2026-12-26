import { describe, expect, it, beforeEach, afterEach } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { GitveilScanner } from "../scanner.js";
import { generateSarifReport } from "../sarif.js";

describe("GitveilScanner Engine", () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "gitveil-scanner-test-"));
  });

  afterEach(async () => {
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {}
  });

  it("scans clean directories with 0 findings and exit code 0", async () => {
    await fs.writeFile(
      path.join(tempDir, "index.ts"),
      `export function hello() { return "world"; }\n`,
      "utf8"
    );
    await fs.writeFile(
      path.join(tempDir, ".env.example"),
      `PORT=3000\nDATABASE_URL=postgres://localhost:5432/app\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir });

    expect(res.report.findings.length).toBe(0);
    expect(res.exitCode).toBe(0);
    expect(res.report.summary.riskScore).toBe(0);
    expect(res.report.summary.riskLevel).toBe("clean");
  });

  it("flags high and critical risk findings and returns exit code 1", async () => {
    await fs.writeFile(
      path.join(tempDir, "server.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir, failOn: "high" });

    expect(res.report.findings.length).toBe(1);
    expect(res.exitCode).toBe(1);
    expect(res.report.summary.riskScore).toBeGreaterThanOrEqual(75);
    expect(res.report.summary.riskLevel).toBe("critical");
  });

  it("respects failOn = 'never' by returning exit code 0", async () => {
    await fs.writeFile(
      path.join(tempDir, "server.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir, failOn: "never" });

    expect(res.report.findings.length).toBe(1);
    expect(res.exitCode).toBe(0);
  });

  it("skips files ignored by .gitignore and .gitveilignore", async () => {
    await fs.writeFile(path.join(tempDir, ".gitignore"), "ignored.ts\nfixtures/**\n", "utf8");
    await fs.writeFile(path.join(tempDir, ".gitveilignore"), "veil-ignored.ts\n", "utf8");

    await fs.mkdir(path.join(tempDir, "fixtures"), { recursive: true });
    await fs.writeFile(
      path.join(tempDir, "fixtures", "secret.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );
    await fs.writeFile(
      path.join(tempDir, "ignored.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );
    await fs.writeFile(
      path.join(tempDir, "veil-ignored.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );
    await fs.writeFile(
      path.join(tempDir, "tracked.ts"),
      `export const ok = true;\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir });

    expect(res.report.findings.length).toBe(0);
    expect(res.report.summary.filesIgnored).toBeGreaterThanOrEqual(3);
  });

  it("skips binary files containing null bytes", async () => {
    const binBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x0d, 0x0a, 0x1a]);
    await fs.writeFile(path.join(tempDir, "logo.png"), binBuffer);

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir });

    expect(res.report.summary.binaryFilesSkipped).toBe(1);
    expect(res.report.findings.length).toBe(0);
  });

  it("skips files that exceed maxFileSize", async () => {
    const largeContent = "const x = 1;\n".repeat(1000);
    await fs.writeFile(path.join(tempDir, "huge.ts"), largeContent, "utf8");

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir, maxFileSize: 500 });

    expect(res.report.summary.filesScanned).toBe(0);
    expect(res.report.summary.filesIgnored).toBe(1);
  });

  it("generates valid SARIF 2.1.0 output compliant with schema", async () => {
    await fs.writeFile(
      path.join(tempDir, "app.ts"),
      `const key = "ghp_111122223333444455556666777788889999";\n`,
      "utf8"
    );

    const scanner = new GitveilScanner();
    const res = await scanner.scan({ targetPath: tempDir });

    const sarif = generateSarifReport(res.report);
    expect(sarif.version).toBe("2.1.0");
    expect(sarif.runs.length).toBe(1);
    expect(sarif.runs[0].tool.driver.name).toBe("Gitveil");
    expect(sarif.runs[0].results.length).toBe(1);
    expect(sarif.runs[0].results[0].ruleId).toBe("github-token");
    expect(sarif.runs[0].results[0].level).toBe("error");
  });

  it("reports one finding per secret and puts the most severe first", async () => {
    await fs.writeFile(path.join(tempDir, ".env"), "PORT=3000\n");
    await fs.writeFile(
      path.join(tempDir, "ai.ts"),
      `const cfg = { apiKey: "sk-proj-${"aB3dE5gH7jK9mN1pQ2rS4tU6"}", password: "correct-horse-battery" };\n`
    );

    const { report } = await new GitveilScanner().scan({ targetPath: tempDir });
    expect(report.findings.map((f) => f.ruleId).sort()).toEqual([
      "env-file",
      "hardcoded-password",
      "openai-api-key"
    ]);
    expect(report.findings.at(-1)?.ruleId).toBe("env-file");
    expect(report.findings.at(-1)?.preview).toBe("");
  });
});
