import fs from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { VERSION } from "@gitveil/shared";
import { BUNDLE, cli, createRepo, FAKE_TOKEN, LEAK, removeRepo } from "../../../scanner/src/__tests__/repo.js";

describe("command line", () => {
  let dir: string;

  beforeAll(async () => {
    dir = await createRepo();
    await fs.writeFile(path.join(dir, "api.ts"), LEAK);
  });
  afterAll(() => removeRepo(dir));

  it("keeps package.json, source and bundle on the same version", async () => {
    const pkg = JSON.parse(await fs.readFile(path.resolve(BUNDLE, "../../package.json"), "utf8"));
    expect(pkg.version).toBe(VERSION);
    expect((await cli(dir, "--version")).output.trim()).toBe(VERSION);
  });

  it("rejects unknown severities instead of letting everything through", async () => {
    expect((await cli(dir, "scan", "--fail-on", "hihg")).code).toBe(2);
    expect((await cli(dir, "install", "--fail-on", "hihg")).code).toBe(2);
    expect((await cli(dir, "scan", "--format", "xml")).code).toBe(2);
  });

  it("uses severityThreshold from the config file unless --fail-on is given", async () => {
    const config = path.join(dir, "gitveil.config.json");
    await fs.writeFile(config, JSON.stringify({ severityThreshold: "never" }));
    expect((await cli(dir, "scan")).code).toBe(0);
    expect((await cli(dir, "scan", "--fail-on", "high")).code).toBe(1);
    await fs.rm(config);
    expect((await cli(dir, "scan")).code).toBe(1);
  });

  it("prints complete JSON without the raw secret", async () => {
    const { output } = await cli(dir, "scan", "--json");
    expect(JSON.parse(output).summary.findings).toBe(1);
    expect(output).not.toContain(FAKE_TOKEN);
  });
});
