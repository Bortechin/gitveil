import { describe, expect, it } from "vitest";
import path from "node:path";
import { isPathInsideRoot, normalizePath } from "../path-utils.js";

describe("Path Safety & Normalization", () => {
  it("normalizes Windows backslashes to forward slashes", () => {
    expect(normalizePath("src\\components\\Button.tsx")).toBe("src/components/Button.tsx");
    expect(normalizePath("C:\\Users\\app\\test.ts")).toBe("C:/Users/app/test.ts");
  });

  it("accurately detects if a target path is inside root", () => {
    const root = path.resolve("/project/repo");
    const inside = path.resolve("/project/repo/src/index.ts");
    const outside = path.resolve("/project/other/secret.txt");
    const parent = path.resolve("/project");

    expect(isPathInsideRoot(inside, root)).toBe(true);
    expect(isPathInsideRoot(outside, root)).toBe(false);
    expect(isPathInsideRoot(parent, root)).toBe(false);
  });
});
