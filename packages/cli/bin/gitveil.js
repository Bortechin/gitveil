#!/usr/bin/env node

import { runCli } from "../dist/index.js";

runCli().catch((err) => {
  console.error("Gitveil fatal error:", err);
  process.exit(2);
});
