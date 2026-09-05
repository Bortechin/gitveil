# Gitveil Security Model & Disclaimers

Understanding what Gitveil does — and does **not** do — is critical for maintaining an effective defensive security posture.

---

## 1. What Gitveil Guarantees

- **Zero Exfiltration:** Gitveil performs 100% of its scanning, rule evaluation, and report generation locally. It contains no telemetry, analytics, or external API endpoints.
- **Safe by Design:** Gitveil never persists raw secrets in findings, JSON reports, terminal output, or browser state. Sensitive values are masked (e.g. `sk-ab••••••••91kd`) and identified via SHA-256 fingerprints.
- **Index-Accurate Pre-Commit Scanning:** When invoked with `--staged`, Gitveil inspects the Git index directly to prevent unstaged local changes from masking or contaminating the scan.

---

## 2. What Gitveil Does NOT Guarantee

> [!CAUTION]
> **Important Security Disclaimer:** Gitveil is not a replacement for comprehensive code review, threat modeling, or dedicated penetration testing. No static regex or entropy scanner can guarantee 100% detection of all credentials or privacy leaks.

- Gitveil does not guarantee that a repository with 0 findings is completely vulnerability-free.
- Novel token formats, proprietary internal authentication headers, or obfuscated keys (e.g. split across strings or base64-encoded in unusual structures) may avoid detection.

---

## 3. Why Secret Rotation is Still Mandatory

When Gitveil flags an exposed secret in an existing repository:
1. **Removing the secret from the file is NOT sufficient** if the commit has ever been pushed to a remote repository or fork.
2. Attackers continuously scrape public Git feeds and mirror trees within seconds of a push.
3. **Remediation Order:**
   1. **Revoke and Rotate:** Immediately deactivate the credential on the vendor's dashboard (AWS IAM, Stripe, GitHub, OpenAI, etc.).
   2. **Audit Access Logs:** Review API logs (e.g. AWS CloudTrail, Stripe Event Logs) for unauthorized actions taken during the window of exposure.
   3. **Purge Git History:** If the commit was pushed, rewrite history using tools like `git filter-repo` or BFG Repo-Cleaner and force-push to all branches.

---

## 4. False Positives & Baseline Philosophy

Security tooling that produces constant noise is disabled by frustrated developers. Gitveil minimizes false positives by:
- Checking surrounding variable context (avoiding `password = ""` or `process.env.PASSWORD`).
- Validating Shannon entropy and character diversity before flagging strings.
- Providing baseline suppression (`.gitveil-baseline.json`) so legacy repositories can adopt pre-commit gates without blocking on historical findings.
