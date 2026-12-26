import path from "node:path";

export function normalizePath(filePath: string): string {
  if (!filePath) return "";
  return filePath.replace(/\\/g, "/");
}

export function isPathInsideRoot(targetPath: string, rootDir: string): boolean {
  const resolvedTarget = path.resolve(targetPath);
  const resolvedRoot = path.resolve(rootDir);

  const relative = path.relative(resolvedRoot, resolvedTarget);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

export function getRelativePosixPath(fullPath: string, rootDir: string): string {
  const relative = path.relative(rootDir, fullPath);
  return normalizePath(relative);
}
