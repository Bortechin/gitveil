import fs from "node:fs/promises";
import { isPathInsideRoot } from "@gitveil/shared";

export interface SymlinkCheckResult {
  isSymlink: boolean;
  escapesRoot: boolean;
  realPath?: string;
}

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
    return { isSymlink: false, escapesRoot: true };
  }
}
