# Gitveil Rules Catalog

Gitveil includes a curated suite of detection rules designed for low false-positive rates, high precision, and actionable explanations.

| Rule ID | Category | Severity | Description |
| :--- | :--- | :--- | :--- |
| `private-key` | `private-key` | **CRITICAL** | Unencrypted private cryptographic key blocks (RSA, EC, OpenSSH, DSA, PGP). |
| `github-token` | `token` | **CRITICAL** | GitHub personal access tokens, OAuth tokens, and fine-grained PATs. |
| `stripe-secret-key` | `secret` | **CRITICAL** | Stripe live secret (`sk_live_`) and restricted (`rk_live_`) API keys. |
| `aws-access-key` | `credential` | **HIGH** | Amazon Web Services (AWS) Access Key IDs and secret keys. |
| `openai-api-key` | `secret` | **HIGH** | OpenAI standard, project, and service account API keys. |
| `anthropic-api-key` | `secret` | **HIGH** | Anthropic Claude API keys. |
| `slack-token` | `token` | **HIGH** | Slack bot, app, and user OAuth API tokens. |
| `google-api-key` | `secret` | **HIGH** | Google Cloud Platform and Firebase API keys. |
| `generic-bearer-token`| `token` | **HIGH** | Hardcoded HTTP Authorization Bearer tokens. |
| `hardcoded-password` | `password` | **HIGH** | High-entropy password and secret assignments (filters safe references like `process.env`). |
| `high-entropy-secret` | `secret` | **HIGH** | High Shannon entropy strings assigned to sensitive variable names. |
| `credential-file` | `credential` | **HIGH** / **CRITICAL** | Dedicated credential stores (`credentials.json`, `id_rsa`, `*.key`, `*.pem`). |
| `env-file` | `env` | **MEDIUM** | Tracked or staged environment files (`.env`, `.env.production`). |
| `jwt-token` | `token` | **MEDIUM** | Hardcoded JSON Web Tokens containing claims or sessions. |
| `personal-email` | `personal-data` | **LOW** | Personal developer email addresses exposed in source files. |
| `local-path` | `path` | **LOW** | Workstation filesystem paths exposing operating system usernames. |

---

## Detailed Rule Explanations

You can query full descriptions and remediation recommendations from the CLI:

```bash
gitveil explain <rule-id>
```

### Example: `private-key`
- **Why it matters:** Private keys grant full cryptographic authority over SSH servers, TLS certificates, and identity assertions.
- **Remediation:** If committed or pushed, revoke the certificate immediately and generate a new key pair. Remove the file from Git history using BFG Repo-Cleaner or `git filter-repo`.

### Example: `hardcoded-password`
- **Why it matters:** Credentials embedded in source control will be copied across branches, forks, and build environments.
- **Safe Patterns:** Safe usages such as `password = process.env.DB_PASSWORD` or empty placeholders `password = ""` are automatically recognized and will not trigger findings.
