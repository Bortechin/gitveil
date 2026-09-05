import fs from "node:fs/promises";
import path from "node:path";
import { BASELINE_FILE_NAME, BaselineData, Finding, VERSION } from "@gitveil/shared";

/**
 * Loads baseline fingerprints from .gitveil-baseline.json.
 */
export async function loadBaseline(
  rootDir: string,
  customBaselinePath?: string
): Promise<Set<string>> {
  const filePath = customBaselinePath
    ? path.resolve(rootDir, customBaselinePath)
    : path.join(rootDir, BASELINE_FILE_NAME);

  try {
    const raw = await fs.readFile(filePath, "utf8");
    const data: BaselineData = JSON.parse(raw);
    return new Set(data.fingerprints || []);
  } catch {
    return new Set();
  }
}

/**
 * Saves current finding fingerprints to .gitveil-baseline.json.
 * Does NOT include any secret values or previews.
 */
export async function saveBaseline(
  rootDir: string,
  findings: readonly Finding[],
  customBaselinePath?: string
): Promise<string> {
  const filePath = customBaselinePath
    ? path.resolve(rootDir, customBaselinePath)
    : path.join(rootDir, BASELINE_FILE_NAME);

  const fingerprints = Array.from(
    new Set(findings.map((f) => f.fingerprint))
  ).sort();

  const baselineData: BaselineData = {
    version: VERSION,
    createdAt: new Date().toISOString(),
    fingerprints
  };

  await fs.writeFile(filePath, JSON.stringify(baselineData, null, 2) + "\n", "utf8");
  return filePath;
}
