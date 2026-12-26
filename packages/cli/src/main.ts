import { runCli } from "./index.js";

runCli().catch((err: unknown) => {
  console.error("Gitveil fatal error:", err instanceof Error ? err.message : err);
  process.exitCode = 2;
});
