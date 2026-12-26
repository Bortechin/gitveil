# The commit hook

```bash
npx -y github:Bortechin/gitveil install
```

`install` does two things in the current repository:

1. Copies the scanner, a single file, to `.git/gitveil/gitveil.mjs`.
2. Adds a block to the `pre-commit` hook that runs this copy on the staged files.

Nothing is looked up on npm or downloaded when you commit. The copy changes only when you run `install` again, which is also how you update it.

## With hooks you already have

- The block goes to the top of an existing shell hook, so a hook that ends with `exit 0` cannot skip it. The rest of the file stays as it is.
- With Husky the block goes into `.husky/pre-commit`. That file is shared through the repository, the scanner copy is not: everyone runs `install` once. Until then the hook prints that the commit was not scanned.
- A hook written in another language is left alone and `install` stops with an error.
- If `core.hooksPath` points to a folder outside the repository, `install` stops too, because that folder is shared by your other projects.

## What is scanned

The staged version of each file, not the one on disk. Files matching `.gitveilignore` or `ignore` in `gitveil.config.json` are skipped. Files you add with `git add -f` are scanned even if `.gitignore` lists them.

## Change the limit or remove it

```bash
npx -y github:Bortechin/gitveil install --fail-on medium
npx -y github:Bortechin/gitveil uninstall
```
