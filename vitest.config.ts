import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: [
      "packages/**/*.test.ts",
      "packages/**/*.spec.ts",
      "tests/**/*.test.ts"
    ],
    alias: {
      "@gitveil/shared": path.resolve(__dirname, "packages/shared/src"),
      "@gitveil/rules": path.resolve(__dirname, "packages/rules/src"),
      "@gitveil/scanner": path.resolve(__dirname, "packages/scanner/src")
    }
  }
});
