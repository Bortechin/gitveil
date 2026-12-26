# gitveil

**English** · [Türkçe](README.tr.md)

[![CI](https://github.com/Bortechin/gitveil/actions/workflows/ci.yml/badge.svg)](https://github.com/Bortechin/gitveil/actions/workflows/ci.yml)

Stops API keys, passwords and private files before they get into a commit. Runs on your computer, sends nothing anywhere.

<p align="center">
  <img src="docs/blocked-commit.svg" width="760" alt="A git commit stopped by gitveil: an OpenAI API key in src/ai.ts and a tracked .env file were found.">
</p>

## Try it

You need [Node.js](https://nodejs.org) 20 or newer and Git. Open a terminal in your project:

```bash
npx -y github:Bortechin/gitveil scan
```

## Guard every commit

```bash
npx -y github:Bortechin/gitveil install
```

This copies the scanner into the `.git` folder of that project and adds a pre-commit hook. From then on every commit is checked offline: nothing is downloaded when you commit. An existing hook, including Husky's, keeps working. Changed your mind?

```bash
npx -y github:Bortechin/gitveil uninstall
```

> npm 12 blocks packages that come straight from GitHub. If you see `EALLOWGIT`, write `npx -y --allow-git=all github:Bortechin/gitveil scan`.

## What it catches

| Severity | Examples |
| :--- | :--- |
| Critical | Private keys, GitHub tokens, live Stripe keys |
| High | OpenAI, Anthropic, Google, AWS and Slack keys, hardcoded passwords, bearer tokens, random-looking secrets, `credentials.json` and similar files |
| Medium | `.env` files, JSON Web Tokens |
| Low | Personal email addresses, paths that reveal your computer's user name |

Values are masked in every output. A commit is stopped at **high** or above; change it with `install --fail-on medium`. All 16 rules: [docs/rules.md](docs/rules.md).

## Useful options

| Command | What it does |
| :--- | :--- |
| `scan --staged` | Checks only what you are about to commit |
| `scan --verbose` | Adds the fingerprint of each finding and how to fix it |
| `scan --json`, `scan --format sarif` | Reports for other tools and GitHub code scanning |
| `explain private-key` | Why a rule matters and what to do |
| `allow <fingerprint>` | Stops reporting one false alarm |
| `baseline` | Accepts everything found today, reports only what is new |

Settings live in `gitveil.config.json` and `.gitveilignore`: [docs/configuration.md](docs/configuration.md). GitHub Actions: [docs/ci.md](docs/ci.md).

## Good to know

No scanner finds everything. If a key has already been pushed, deleting it from the code is not enough: revoke it at the service that issued it.

[Report a problem](https://github.com/Bortechin/gitveil/issues) · [Contribute](CONTRIBUTING.md) · [MIT license](LICENSE)
