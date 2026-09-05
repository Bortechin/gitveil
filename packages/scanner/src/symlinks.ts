import fs from "node:fs/promises";
import { isPathInsideRoot } from "@gitveil/shared";

export interface SymlinkCheckResult {
  isSymlink: boolean;
  escapesRoot: boolean;
  realPath?: string;
}

/**
 * Checks if a path is a symbolic link and whether it resolves to a target outside the root directory.
 */
export async function checkSymlinkSafety(
  targetPath: string,
  scanRootDir: string
): Promise<SymlinkCheckResult> {
  try {
    const lstat = await fs.lstat(targetPath);
    if (!lstat.isSymbolicLink()) {
      return { isSymlink: false, escapesRoot: false };
    }

    const realPath = await fs.realpath(targetPath);
    const escapesRoot = !isPathInsideRoot(realPath, scanRootDir);

    return {
      isSymlink: true,
      escapesRoot,
      realPath
    };
  } catch {
    // If lstat fails, treat as unsafe
    return { isSymlink: false, escapesRoot: true };
  }
}
