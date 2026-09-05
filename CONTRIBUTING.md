# Contributing to Gitveil

Thank you for your interest in contributing to Gitveil! We welcome contributions from the community to help make developers' code safer before pushing.

---

## 1. Code of Conduct & Philosophy

Gitveil is built on three core pillars:
1. **Local-First:** All scans, hooks, and reports run locally. Telemetry and network telemetry are strictly prohibited.
2. **Explainable:** Findings must provide clear rationale and actionable remediation steps without fear-mongering.
3. **Safe by Design:** Gitveil must never log, output, or store raw secrets in memory or output artifacts.

---

## 2. Monorepo Architecture

Gitveil is structured as an npm workspaces monorepo:

```text
gitveil/
├── packages/
│   ├── shared/      # Core types, risk math, redaction, fingerprints, path utilities
│   ├── rules/       # Detection rule definitions and registry
│   ├── scanner/     # Directory walker, git index reader, hook manager, SARIF generator
│   └── cli/         # Command-line interface and terminal formatting
├── apps/
│   └── web/         # Client-side Next.js report visualization viewer
├── examples/        # Clean and intentionally vulnerable test fixtures
└── docs/            # Deep-dive documentation
```

---

## 3. Development Setup

Requirements:
- Node.js >= 20.0.0
- npm >= 10.0.0
- Git

Clone and install dependencies:

```bash
git clone https://github.com/gitveil/gitveil.git
cd gitveil
npm install
```

Build all packages:

```bash
npm run build
```

Run test suite:

```bash
npm test
```

Test CLI directly on demo fixtures:

```bash
node packages/cli/bin/gitveil.js scan ./examples/clean-demo
node packages/cli/bin/gitveil.js scan ./examples/vulnerable-demo
```

---

## 4. How to Add a New Detection Rule

All detection rules live in `packages/rules/src/`. Adding a rule is straightforward and modular.

### Step 1: Implement the `ScanRule` Interface

Create your rule file (e.g. `packages/rules/src/my-service.ts`):

```ts
import { FindingCandidate } from "@gitveil/shared";
import { RuleContext, ScanRule } from "./rule.interface.js";

const MY_TOKEN_REGEX = /\b(myprefix_[a-zA-Z0-9]{32})\b/g;

export const myServiceRule: ScanRule = {
  id: "my-service-token",
  name: "MyService API Token",
  category: "token",
  severity: "high",
  description: "Detected a personal access token for MyService.",
  whyItMatters:
    "An exposed token allows unauthorized API access to resources in MyService.",
  remediation:
    "Revoke the token in the MyService security portal and rotate environment variables.",
  scan(context: RuleContext): FindingCandidate[] {
    const candidates: FindingCandidate[] = [];

    context.lines.forEach((line, index) => {
      MY_TOKEN_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = MY_TOKEN_REGEX.exec(line)) !== null) {
        candidates.push({
          ruleId: "my-service-token",
          ruleName: "MyService API Token",
          category: "token",
          severity: "high",
          message: "Active MyService API token detected",
          line: index + 1,
          column: match.index + 1,
          rawSecret: match[1], // Processed for fingerprinting & redaction, then immediately discarded
          description: myServiceRule.description,
          remediation: myServiceRule.remediation
        });
      }
    });

    return candidates;
  }
};
```

### Step 2: Register the Rule

Add your rule to `ALL_RULES` in `packages/rules/src/registry.ts` and re-export it in `packages/rules/src/index.ts`.

### Step 3: Write Unit Tests

Add tests in `packages/rules/src/__tests__/rules.test.ts`:
- Positive match test (with realistic fake string).
- Negative match test (ensuring benign strings or safe usage patterns are NOT flagged).

---

## 5. Security Testing Requirement

Every rule MUST pass the Gitveil privacy test:
- `JSON.stringify(report)` must NEVER contain the raw secret.
- Redacted preview must mask the sensitive value.
- The raw secret value is discarded after SHA-256 fingerprinting.

---

## 6. Submitting Pull Requests

1. Fork the repository and create a feature branch (`git checkout -b feat/my-new-rule`).
2. Verify all tests and builds pass:
   ```bash
   npm run build
   npm test
   ```
3. Commit your changes with clear messages following Conventional Commits format (`feat: add datadog api key rule`).
4. Submit a Pull Request.

> **IMPORTANT:** Never share real production credentials or private keys in issues or PRs! Always use fake dummy fixtures.
