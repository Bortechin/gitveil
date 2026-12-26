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

async function readIgnoreFile(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

export async function buildStagedIgnoreFilter(
  rootDir: string,
  userPatterns: string[] = []
): Promise<Ignore> {
  return ignore()
    .add(await readIgnoreFile(path.join(rootDir, GITVEILIGNORE_FILE_NAME)))
    .add(userPatterns);
}

export async function buildIgnoreFilter(
  rootDir: string,
  userPatterns: string[] = []
): Promise<Ignore> {
  return ignore()
    .add(DEFAULT_IGNORE_PATTERNS as string[])
    .add(await readIgnoreFile(path.join(rootDir, ".gitignore")))
    .add(await readIgnoreFile(path.join(rootDir, GITVEILIGNORE_FILE_NAME)))
    .add(userPatterns);
}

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

      if (entry.name === ".git" || relativePath.startsWith(".git/")) {
        continue;
      }

      if (ignoreFilter && ignoreFilter.ignores(relativePath)) {
        filesIgnored++;
        continue;
      }

      const symlinkCheck = await checkSymlinkSafety(fullPath, rootDir);
      if (symlinkCheck.isSymlink && symlinkCheck.escapesRoot) {
        filesIgnored++;
        continue;
      }

      if (entry.isDirectory()) {
        await traverse(fullPath);
      } else if (entry.isFile()) {
        try {
          const stats = await fs.stat(fullPath);
          if (stats.size > maxFileSize) {
            filesIgnored++;
            continue;
          }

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
