import { Severity } from "./types.js";

export const VERSION = "1.1.0";
export const TOOL_NAME = "Gitveil";
export const REPOSITORY_URL = "https://github.com/Bortechin/gitveil";
export const TAGLINE = "Scan before you push.";
export const ALT_TAGLINE = "Catch what shouldn't leave your machine.";

export const DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024;

export const CONFIG_FILE_NAME = "gitveil.config.json";
export const BASELINE_FILE_NAME = ".gitveil-baseline.json";
export const GITVEILIGNORE_FILE_NAME = ".gitveilignore";

export const SEVERITY_LEVELS: readonly Severity[] = [
  "critical",
  "high",
  "medium",
  "low",
  "info"
] as const;

export const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0
};

export const DEFAULT_IGNORE_PATTERNS: readonly string[] = [
  ".git/**",
  "node_modules/**",
  ".next/**",
  "dist/**",
  "build/**",
  "coverage/**",
  ".turbo/**",
  ".cache/**",
  ".output/**",
  "out/**",
  ".nyc_output/**",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lockb",
  "bun.lock"
];

export const HOOK_MARKER_START = "# BEGIN GITVEIL HOOK";
export const HOOK_MARKER_END = "# END GITVEIL HOOK";
