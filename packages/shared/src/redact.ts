/**
 * Redacts a sensitive string so that it can be safely displayed in logs,
 * CLI output, and reports without leaking the secret value.
 *
 * Example:
 * "sk-sample-token..." -> "sk-sa••••••••••ken"
 * "secret_pass" -> "se••••••••ss"
 * "abc" -> "•••"
 */
export function redactSecret(secret: string): string {
  if (!secret) {
    return "";
  }

  const trimmed = secret.trim();
  const len = trimmed.length;

  if (len <= 4) {
    return "•".repeat(len);
  }

  if (len <= 8) {
    // Show 1 char at start, 1 char at end
    const start = trimmed.slice(0, 1);
    const end = trimmed.slice(-1);
    return `${start}${"•".repeat(len - 2)}${end}`;
  }

  if (len <= 16) {
    // Show 2 chars at start, 2 chars at end
    const start = trimmed.slice(0, 2);
    const end = trimmed.slice(-2);
    return `${start}${"•".repeat(len - 4)}${end}`;
  }

  // Check for common structured prefixes like "sk-proj-", "ghp_", "AKIA", etc.
  let prefixLen = 4;
  const matchPrefix = trimmed.match(/^(sk-(?:proj-|svcacct-)?|gh[pousr]_|xox[baprs]-|rk_live_|sk_live_|AIza)/);
  if (matchPrefix && matchPrefix[0]) {
    prefixLen = Math.min(matchPrefix[0].length + 2, Math.floor(len / 3));
  }

  const suffixLen = Math.min(4, Math.floor((len - prefixLen) / 2));
  const maskedLen = Math.max(4, len - prefixLen - suffixLen);

  const start = trimmed.slice(0, prefixLen);
  const end = trimmed.slice(-suffixLen);

  return `${start}${"•".repeat(maskedLen)}${end}`;
}

/**
 * Redacts local filesystem paths to avoid exposing private usernames.
 * e.g. "C:\\Users\\<user>\\Desktop\\app" -> "C:\\Users\\••••••\\Desktop\\app"
 * "/Users/<user>/projects" -> "/Users/••••••/projects"
 * "/home/<user>/projects" -> "/home/••••••/projects"
 */
export function redactPath(pathStr: string): string {
  if (!pathStr) return "";

  return pathStr
    .replace(/(C:[\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••")
    .replace(/([\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••")
    .replace(/([\\/]home[\\/])([^\\/\s"']+)/gi, "$1••••••");
}
