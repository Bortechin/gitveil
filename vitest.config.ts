import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    testTimeout: 60_000,
    hookTimeout: 60_000,
    include: ["packages/**/*.test.ts"],
    alias: {
      "@gitveil/shared": path.resolve(__dirname, "packages/shared/src"),
      "@gitveil/rules": path.resolve(__dirname, "packages/rules/src"),
      "@gitveil/scanner": path.resolve(__dirname, "packages/scanner/src")
    }
  }
});
