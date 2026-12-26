import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const bundledPackages = ["commander", "ignore", "picocolors"];

const result = await build({
  entryPoints: [path.join(root, "packages/cli/src/main.ts")],
  bundle: true,
  write: false,
  platform: "node",
  target: "node20",
  format: "esm",
  charset: "utf8",
  legalComments: "none",
  tsconfig: path.join(root, "tsconfig.json"),
  banner: {
    js: 'import { createRequire } from "node:module";\nconst require = createRequire(import.meta.url);'
  }
});

const { outputText } = ts.transpileModule(result.outputFiles[0].text, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    newLine: ts.NewLineKind.LineFeed,
    removeComments: true
  }
});

const licenses = [];
for (const name of bundledPackages) {
  const dir = path.join(root, "node_modules", name);
  const { version, license } = JSON.parse(await fs.readFile(path.join(dir, "package.json"), "utf8"));
  const file = (await fs.readdir(dir)).find((entry) => /^licen[cs]e/i.test(entry));
  const text = (await fs.readFile(path.join(dir, file), "utf8")).replace(/\r\n/g, "\n").trim();
  licenses.push(`${name} ${version} (${license})\n\n${text}\n`);
}

await fs.mkdir(path.join(root, "bin"), { recursive: true });
await fs.writeFile(path.join(root, "bin/gitveil.mjs"), `#!/usr/bin/env node\n${outputText}`);
await fs.writeFile(
  path.join(root, "bin/THIRD-PARTY-LICENSES.txt"),
  licenses.join(`\n${"-".repeat(72)}\n\n`)
);
