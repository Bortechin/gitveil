import fs from "node:fs/promises";
import path from "node:path";
import { CONFIG_FILE_NAME, GitveilConfig, Severity } from "@gitveil/shared";

const VALID_SEVERITIES = new Set(["critical", "high", "medium", "low", "info", "never"]);

export class ConfigError extends Error {
  constructor(message: string) {
    super(`[Gitveil Config Error] ${message}`);
    this.name = "ConfigError";
  }
}

/**
 * Validates a loaded configuration object.
 */
export function validateConfig(raw: unknown): GitveilConfig {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new ConfigError("Config file must contain a JSON object.");
  }

  const obj = raw as Record<string, unknown>;
  const config: GitveilConfig = {};

  if (obj.severityThreshold !== undefined) {
    if (
      typeof obj.severityThreshold !== "string" ||
      !VALID_SEVERITIES.has(obj.severityThreshold)
    ) {
      throw new ConfigError(
        `Invalid severityThreshold: "${obj.severityThreshold}". Must be one of: critical, high, medium, low, info, never.`
      );
    }
    config.severityThreshold = obj.severityThreshold as Severity | "never";
  }

  if (obj.maxFileSize !== undefined) {
    if (typeof obj.maxFileSize !== "number" || obj.maxFileSize <= 0) {
      throw new ConfigError("Invalid maxFileSize: must be a positive number of bytes.");
    }
    config.maxFileSize = obj.maxFileSize;
  }

  if (obj.ignore !== undefined) {
    if (
      !Array.isArray(obj.ignore) ||
      !obj.ignore.every((item) => typeof item === "string")
    ) {
      throw new ConfigError("Invalid ignore: must be an array of string glob patterns.");
    }
    config.ignore = obj.ignore;
  }

  if (obj.disabledRules !== undefined) {
    if (
      !Array.isArray(obj.disabledRules) ||
      !obj.disabledRules.every((item) => typeof item === "string")
    ) {
      throw new ConfigError("Invalid disabledRules: must be an array of rule ID strings.");
    }
    config.disabledRules = obj.disabledRules;
  }

  if (obj.allowlist !== undefined) {
    if (
      !Array.isArray(obj.allowlist) ||
      !obj.allowlist.every((item) => typeof item === "string")
    ) {
      throw new ConfigError("Invalid allowlist: must be an array of fingerprint strings.");
    }
    config.allowlist = obj.allowlist;
  }

  if (obj.includeIgnored !== undefined) {
    if (typeof obj.includeIgnored !== "boolean") {
      throw new ConfigError("Invalid includeIgnored: must be a boolean.");
    }
    config.includeIgnored = obj.includeIgnored;
  }

  return config;
}

/**
 * Loads and validates gitveil.config.json from the specified directory.
 * Returns default config if the file does not exist.
 */
export async function loadConfig(rootDir: string): Promise<GitveilConfig> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);

  try {
    const rawContent = await fs.readFile(configPath, "utf8");
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent);
    } catch (parseErr: unknown) {
      const msg = parseErr instanceof Error ? parseErr.message : String(parseErr);
      throw new ConfigError(`Failed to parse ${CONFIG_FILE_NAME} as valid JSON: ${msg}`);
    }

    return validateConfig(parsed);
  } catch (err: unknown) {
    if (err instanceof ConfigError) {
      throw err;
    }
    // File not found is normal, return empty config
    return {};
  }
}

/**
 * Appends a finding fingerprint to gitveil.config.json allowlist.
 */
export async function addFingerprintToConfig(
  rootDir: string,
  fingerprint: string
): Promise<void> {
  const configPath = path.join(rootDir, CONFIG_FILE_NAME);
  let config: GitveilConfig = {};

  try {
    config = await loadConfig(rootDir);
  } catch {
    config = {};
  }

  const allowlist = new Set(config.allowlist || []);
  allowlist.add(fingerprint);
  config.allowlist = Array.from(allowlist);

  await fs.writeFile(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
}
