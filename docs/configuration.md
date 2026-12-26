# Configuration

Both files are optional and go in the folder you scan, usually the root of the repository.

## gitveil.config.json

```json
{
  "severityThreshold": "high",
  "maxFileSize": 5242880,
  "ignore": ["fixtures/**"],
  "disabledRules": ["personal-email"],
  "allowlist": ["df1c996b197d23146ef81ec286c4226c"]
}
```

| Option | Default | Description |
| :--- | :--- | :--- |
| `severityThreshold` | `"high"` | Lowest severity that makes `scan` fail: `critical`, `high`, `medium`, `low`, `info` or `never`. `--fail-on` wins over it, and the commit hook always passes `--fail-on`. |
| `maxFileSize` | `5242880` | Larger files are skipped, in bytes. |
| `ignore` | `[]` | Paths to skip, written like in `.gitignore`. |
| `disabledRules` | `[]` | Rule IDs to turn off. |
| `allowlist` | `[]` | Fingerprints of findings to ignore. |
| `includeIgnored` | `false` | Also scans files listed in `.gitignore` and `.gitveilignore`. |

## .gitveilignore

Same syntax as `.gitignore`:

```text
fixtures/**
examples/demo-secret.txt
```

Use it for test data, not to hide real keys.

## False alarms

Find the fingerprint with `scan --verbose`, then:

```bash
npx -y github:Bortechin/gitveil allow <fingerprint>
```

The fingerprint is a hash, it does not contain the value itself. It depends on the file and the line, so a finding that moves is reported again.

## Baseline

```bash
npx -y github:Bortechin/gitveil baseline
```

Writes the fingerprints of everything found today to `.gitveil-baseline.json`. Later scans report only what is new.
