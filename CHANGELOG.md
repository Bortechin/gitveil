# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-09-05

### Added
- Initial public release of Gitveil.
- High-performance local-first repository scanner engine.
- 16 built-in security detection rules:
  - Unencrypted private cryptographic key blocks (RSA, EC, OpenSSH, DSA, PGP)
  - GitHub personal access tokens, OAuth tokens, and fine-grained PATs
  - Amazon Web Services (AWS) Access Key IDs and secret credentials
  - Stripe live secret and restricted API keys
  - OpenAI API keys (including project and service account tokens)
  - Anthropic Claude API keys
  - Slack Bot, App, and User tokens
  - Google Cloud and Firebase API keys
  - JSON Web Tokens (JWT)
  - HTTP Generic Bearer authorization tokens
  - Context-aware hardcoded password assignments (excluding safe env lookups)
  - Tracked sensitive environment files (`.env`, `.env.production`)
  - Cloud credentials and keystore files (`credentials.json`, `id_rsa`, `*.key`, `*.pem`)
  - Personal email addresses in source files
  - Operating system workstation paths exposing developer usernames
  - Shannon high-entropy secret detection with contextual scoring
- Non-destructive Git pre-commit hook integration (`gitveil install` / `gitveil uninstall`).
- Git index staged scanning (`gitveil scan --staged`) to scan exact commit payloads before push.
- Safe-by-design redaction: raw secrets are never retained in findings, JSON reports, or terminal logs.
- Deterministic SHA-256 fingerprinting for findings.
- Baseline management (`.gitveil-baseline.json`) to safely adopt Gitveil in legacy projects without blocking on historical findings.
- Allowlist configuration (`gitveil.config.json` and `gitveil allow <fingerprint>`).
- Cross-platform path traversal and symlink boundary protections.
- SARIF 2.1.0 output support (`--format sarif`) for GitHub Code Scanning integration.
- Standalone zero-backend browser report viewer (`apps/web`) with English and Turkish language support.
- Fully offline and telemetry-free architecture: your code stays on your machine.
