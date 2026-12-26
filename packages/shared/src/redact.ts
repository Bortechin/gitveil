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
    const start = trimmed.slice(0, 1);
    const end = trimmed.slice(-1);
    return `${start}${"•".repeat(len - 2)}${end}`;
  }

  if (len <= 16) {
    const start = trimmed.slice(0, 2);
    const end = trimmed.slice(-2);
    return `${start}${"•".repeat(len - 4)}${end}`;
  }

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

export function redactPath(pathStr: string): string {
  if (!pathStr) return "";

  return pathStr
    .replace(/(C:[\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••")
    .replace(/([\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••")
    .replace(/([\\/]home[\\/])([^\\/\s"']+)/gi, "$1••••••");
}
