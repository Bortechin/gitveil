import { describe, expect, it } from "vitest";
import { calculateShannonEntropy, getCharacterDiversity } from "../entropy.js";

describe("Entropy & Diversity calculations", () => {
  it("computes 0 entropy for empty strings", () => {
    expect(calculateShannonEntropy("")).toBe(0);
  });

  it("computes 0 entropy for repetitive single-character strings", () => {
    expect(calculateShannonEntropy("aaaaaaa")).toBe(0);
  });

  it("computes high entropy (> 4.0) for randomized secret tokens", () => {
    // 32-char high-entropy string
    const secret = "9uFb$pQx7!LkZ2@mN4#rTw8%yV1&sD6*";
    const entropy = calculateShannonEntropy(secret);
    expect(entropy).toBeGreaterThan(4.2);
  });

  it("calculates character diversity accurately", () => {
    const diversity = getCharacterDiversity("SuperSecret123!");
    expect(diversity.hasUppercase).toBe(true);
    expect(diversity.hasLowercase).toBe(true);
    expect(diversity.hasDigits).toBe(true);
    expect(diversity.hasSymbols).toBe(true);
    expect(diversity.uniqueRatio).toBeGreaterThan(0.5);
  });
});
