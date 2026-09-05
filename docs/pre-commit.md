# Git Pre-Commit Hook Integration

Gitveil can run automatically as a Git `pre-commit` hook to block commits before secrets leave your workstation.

---

## 1. Installation

Inside your Git repository, run:

```bash
gitveil install
```

You can customize the blocking severity threshold:

```bash
gitveil install --fail-on critical
```

This writes the hook configuration to `.git/hooks/pre-commit` and marks it executable.

---

## 2. Safe Hook Management

Gitveil **never overwrites** existing hooks blindly. It isolates its logic inside clear boundary markers:

```sh
# BEGIN GITVEIL HOOK
if command -v gitveil >/dev/null 2>&1; then
  gitveil scan --staged --fail-on high
elif command -v npx >/dev/null 2>&1; then
  npx --yes gitveil scan --staged --fail-on high
...
# END GITVEIL HOOK
```

If your project already uses Husky, Lefthook, or a custom pre-commit script, Gitveil safely appends its check without disrupting your workflow.

---

## 3. Staged-Only Inspection

During a pre-commit check, Gitveil executes with `--staged`.

Instead of scanning your entire working tree, it queries the **Git Index** directly (`git show :<path>`). This ensures that unstaged edits on disk do not cause false positives or obscure what is actually being committed.

---

## 4. Uninstallation

To safely remove Gitveil's pre-commit hook without affecting other scripts:

```bash
gitveil uninstall
```
