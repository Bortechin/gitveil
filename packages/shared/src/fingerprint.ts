import crypto from "node:crypto";

/**
 * Computes a deterministic SHA-256 fingerprint for a finding.
 * The fingerprint identifies the finding uniquely and deterministically
 * based on rule ID, relative file path, line number, and a sanitized hash
 * of the token itself (so the raw token is never exposed in the fingerprint,
 * but identical tokens in the same file match across scans).
 */
export function computeFingerprint(
  ruleId: string,
  relativePath: string,
  secretSnippet: string,
  line: number
): string {
  // Hash the secret snippet first so the input to fingerprint contains no raw secret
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
