import path from "node:path";

/**
 * Normalizes any file path to use POSIX standard forward slashes.
 * Ensures consistent output across Windows, macOS, and Linux.
 */
export function normalizePath(filePath: string): string {
  if (!filePath) return "";
  return filePath.replace(/\\/g, "/");
}

/**
 * Validates that a target path resides within the specified root directory.
 * Prevents directory traversal attacks.
 */
export function isPathInsideRoot(targetPath: string, rootDir: string): boolean {
  const resolvedTarget = path.resolve(targetPath);
  const resolvedRoot = path.resolve(rootDir);

  const relative = path.relative(resolvedRoot, resolvedTarget);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

/**
 * Returns a clean relative path from rootDir, formatted with POSIX forward slashes.
 */
export function getRelativePosixPath(fullPath: string, rootDir: string): string {
  const relative = path.relative(rootDir, fullPath);
  return normalizePath(relative);
}
