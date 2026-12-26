# GitHub Actions

Fail a pull request when it contains a secret:

```yaml
name: gitveil

on: [push, pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npx -y github:Bortechin/gitveil scan --fail-on high
```

To make sure the scanner never changes without you noticing, add a commit hash: `github:Bortechin/gitveil#<commit>`.

## Findings in the Security tab

```yaml
name: gitveil

on: [pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npx -y github:Bortechin/gitveil scan --format sarif --output gitveil.sarif --fail-on never
      - uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: gitveil.sarif
```

## Exit codes

| Code | Meaning |
| :--- | :--- |
| `0` | Nothing at or above the `--fail-on` severity |
| `1` | At least one finding at or above it |
| `2` | The scan could not run: wrong option, broken config file, not a Git repository |
