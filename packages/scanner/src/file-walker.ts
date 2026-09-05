import fs from "node:fs/promises";
import path from "node:path";
import ignore, { Ignore } from "ignore";
import {
  DEFAULT_IGNORE_PATTERNS,
  DEFAULT_MAX_FILE_SIZE,
  GITVEILIGNORE_FILE_NAME,
  getRelativePosixPath
} from "@gitveil/shared";
import { isBinaryFile } from "./binary.js";
import { checkSymlinkSafety } from "./symlinks.js";

export interface WalkOptions {
  rootDir: string;
  maxFileSize?: number;
  includeIgnored?: boolean;
  userIgnorePatterns?: string[];
}

export interface WalkResult {
  scannableFiles: Array<{
    absolutePath: string;
    relativePath: string;
    fileSize: number;
  }>;
  filesIgnored: number;
  binaryFilesSkipped: number;
}

/**
 * Loads ignore rules from .gitignore, .gitveilignore, and default ignore patterns.
 */
export async function buildIgnoreFilter(
  rootDir: string,
  userPatterns: string[] = []
): Promise<Ignore> {
  const ig = ignore();

  // Add default patterns
  ig.add(DEFAULT_IGNORE_PATTERNS as string[]);

  // Load .gitignore if present
  try {
    const gitignoreContent = await fs.readFile(path.join(rootDir, ".gitignore"), "utf8");
    ig.add(gitignoreContent);
  } catch {
    // No .gitignore, proceed
  }

  // Load .gitveilignore if present
  try {
    const gitveilignoreContent = await fs.readFile(
      path.join(rootDir, GITVEILIGNORE_FILE_NAME),
      "utf8"
    );
    ig.add(gitveilignoreContent);
  } catch {
    // No .gitveilignore, proceed
  }

  // Add custom user patterns from config
  if (userPatterns.length > 0) {
    ig.add(userPatterns);
  }

  return ig;
}

/**
 * Traverses a repository directory, applying ignore filters, size caps, and binary detection.
 */
export async function walkRepository(options: WalkOptions): Promise<WalkResult> {
  const rootDir = path.resolve(options.rootDir);
  const maxFileSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
  const includeIgnored = options.includeIgnored ?? false;

  const ignoreFilter = includeIgnored
    ? null
    : await buildIgnoreFilter(rootDir, options.userIgnorePatterns);

  const scannableFiles: WalkResult["scannableFiles"] = [];
  let filesIgnored = 0;
  let binaryFilesSkipped = 0;

  async function traverse(currentDir: string): Promise<void> {
    let entries: import("node:fs").Dirent[];
    try {
      entries = await fs.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relativePath = getRelativePosixPath(fullPath, rootDir);

      if (!relativePath) continue;

      // Always skip .git internal directory
      if (entry.name === ".git" || relativePath.startsWith(".git/")) {
        continue;
      }

      // Check ignore filter
      if (ignoreFilter && ignoreFilter.ignores(relativePath)) {
        filesIgnored++;
        continue;
      }

      // Symlink safety check
      const symlinkCheck = await checkSymlinkSafety(fullPath, rootDir);
      if (symlinkCheck.isSymlink && symlinkCheck.escapesRoot) {
        // Escapes root boundary! Skip for security.
        filesIgnored++;
        continue;
      }

      if (entry.isDirectory()) {
        await traverse(fullPath);
      } else if (entry.isFile()) {
        // Check file size
        try {
          const stats = await fs.stat(fullPath);
          if (stats.size > maxFileSize) {
            // File exceeds maximum allowed size, skip
            filesIgnored++;
            continue;
          }

          // Check if file is binary
          const isBinary = await isBinaryFile(fullPath);
          if (isBinary) {
            binaryFilesSkipped++;
            continue;
          }

          scannableFiles.push({
            absolutePath: fullPath,
            relativePath,
            fileSize: stats.size
          });
        } catch {
          // File unreadable or disappeared
          continue;
        }
      }
    }
  }

  await traverse(rootDir);

  return {
    scannableFiles,
    filesIgnored,
    binaryFilesSkipped
  };
}
