# Configuration Guide

Gitveil provides flexible configuration via configuration files, ignore files, and baseline tracking.

---

## 1. `gitveil.config.json`

Place `gitveil.config.json` in your repository root to establish team policies:

```json
{
  "severityThreshold": "high",
  "maxFileSize": 5242880,
  "ignore": [
    "fixtures/**",
    "tests/snapshots/**"
  ],
  "disabledRules": [
    "personal-email"
  ],
  "allowlist": [
    "df1c996b197d23146ef81ec286c4226c"
  ]
}
```

### Options Reference

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `severityThreshold` | `string` | `"high"` | Minimum finding severity that causes exit code 1 (`critical`, `high`, `medium`, `low`, `never`). |
| `maxFileSize` | `number` | `5242880` (5 MB) | Maximum file size in bytes to scan as text. |
| `ignore` | `string[]` | `[]` | Glob patterns to ignore during repository scanning. |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable for all scans in this repository. |
| `allowlist` | `string[]` | `[]` | Array of deterministic finding fingerprints to ignore. |
| `includeIgnored` | `boolean` | `false` | When true, scans files that match `.gitignore` and `.gitveilignore`. |

---

## 2. `.gitveilignore`

You can define ignore patterns in `.gitveilignore` using standard `.gitignore` syntax:

```text
# Ignore mock testing fixtures
tests/fixtures/**
examples/demo-secret.txt
```

> [!CAUTION]
> **Security Notice:** Never use `.gitveilignore` or config ignores to hide real credentials or sensitive keys. Ignores should only be used to silence known, benign test fixtures or synthetic test data.

---

## 3. Allowlist Management

When a test fixture or benign string produces a false positive, do not add the raw secret to your configuration file. Instead, allow the finding's **SHA-256 fingerprint**:

```bash
gitveil allow <fingerprint>
```

This updates `gitveil.config.json` safely without exposing sensitive token contents.

---

## 4. Baseline Management (`.gitveil-baseline.json`)

When adopting Gitveil in large, mature codebases, historical findings might block critical deployment commits. Generate a baseline to suppress legacy issues:

```bash
gitveil baseline
```

This creates `.gitveil-baseline.json` containing only the SHA-256 fingerprints of existing findings. Subsequent pre-commit hooks and scans will only alert on **newly introduced secrets**.
