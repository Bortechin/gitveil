import crypto from "node:crypto";

export function computeFingerprint(
  ruleId: string,
  relativePath: string,
  secretSnippet: string,
  line: number
): string {
  const secretDigest = crypto
    .createHash("sha256")
    .update(secretSnippet.trim())
    .digest("hex")
    .slice(0, 16);

  const payload = `${ruleId}:${relativePath}:${line}:${secretDigest}`;

  return crypto
    .createHash("sha256")
    .update(payload)
    .digest("hex")
    .slice(0, 32);
}
