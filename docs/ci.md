# Continuous Integration (CI/CD) Guide

Gitveil is designed to run seamlessly in CI environments with deterministic exit codes, quiet modes, and SARIF output for GitHub Code Scanning.

---

## 1. Exit Codes

| Exit Code | Meaning | Behavior |
| :--- | :--- | :--- |
| `0` | Clean | No findings detected, or findings are below the `--fail-on` threshold. |
| `1` | Blocking Findings | One or more findings met or exceeded the `--fail-on` threshold. |
| `2` | Runtime Error | Configuration error, invalid path, or missing Git repository for `--staged`. |

---

## 2. GitHub Actions Integration

Create `.github/workflows/gitveil.yml`:

```yaml
name: Gitveil Security Scan

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  security-scan:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Run Gitveil
        run: npx gitveil scan --fail-on high
```

---

## 3. GitHub Code Scanning (SARIF)

Gitveil can output standard SARIF 2.1.0 documents directly into GitHub's Security tab:

```yaml
name: Gitveil SARIF

on:
  pull_request:

jobs:
  scan:
    runs-on: ubuntu-latest
    permissions:
      security-events: write

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Generate SARIF
        run: npx gitveil scan --format sarif --output gitveil.sarif || true

      - name: Upload SARIF to GitHub Code Scanning
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: gitveil.sarif
```
