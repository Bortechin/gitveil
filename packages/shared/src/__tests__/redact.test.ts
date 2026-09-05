import { describe, expect, it } from "vitest";
import { redactPath, redactSecret } from "../redact.js";

describe("Redaction Safety", () => {
  it("never returns raw secret in output", () => {
    const raw = "sk-1234567890abcdefghijklmnop";
    const redacted = redactSecret(raw);

    expect(redacted).not.toBe(raw);
    expect(redacted).toContain("••");
    expect(redacted).toContain("sk-");
    expect(redacted.endsWith("mnop")).toBe(true);
    // Ensure the middle secret is masked
    expect(redacted).not.toContain("1234567890abcdef");
  });

  it("handles short secrets by fully masking them", () => {
    expect(redactSecret("abc")).toBe("•••");
    expect(redactSecret("pass12")).toBe("p••••2");
  });

  it("redacts operating system usernames from paths", () => {
    const winPath = "C:\\Users\\johndoe\\Desktop\\project\\file.ts";
    const redactedWin = redactPath(winPath);
    expect(redactedWin).not.toContain("johndoe");
    expect(redactedWin).toContain("C:\\Users\\••••••\\Desktop");

    const macPath = "/Users/alicedoe/Documents/secret.txt";
    const redactedMac = redactPath(macPath);
    expect(redactedMac).not.toContain("alicedoe");
    expect(redactedMac).toContain("/Users/••••••/Documents");

    const linuxPath = "/home/bobdoe/repo";
    const redactedLinux = redactPath(linuxPath);
    expect(redactedLinux).not.toContain("bobdoe");
    expect(redactedLinux).toContain("/home/••••••/repo");
  });
});
