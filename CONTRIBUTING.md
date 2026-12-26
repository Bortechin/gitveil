# Contributing

```bash
git clone https://github.com/Bortechin/gitveil.git
cd gitveil
npm install
npm test
```

| Folder | Contents |
| :--- | :--- |
| `packages/rules` | One file per detection rule |
| `packages/scanner` | File walking, Git, the commit hook, reports |
| `packages/cli` | Commands and terminal output |
| `packages/shared` | Types, masking, fingerprints, risk score |
| `bin/gitveil.mjs` | Everything above in one file, made by `npm run bundle` |
| `apps/web` | Report viewer that runs in the browser |

After changing anything in `packages`, run `npm run bundle` and commit `bin` too. The tests run the real commands from that file, and CI fails when it is out of date.

## Adding a rule

1. Copy a rule from `packages/rules/src` that looks like yours, for example `github-tokens.ts`.
2. Add it to `ALL_RULES` in `registry.ts`, export it from `index.ts`, list it in `docs/rules.md`.
3. In `rules.test.ts`, test one value it must catch and one harmless value it must ignore.

Never put a real key in code, issues or pull requests.

## Report viewer

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000 and drop in a file written by `scan --output report.json`. The file stays in the browser.
