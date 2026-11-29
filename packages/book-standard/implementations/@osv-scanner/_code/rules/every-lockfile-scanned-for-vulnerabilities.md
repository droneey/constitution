---
level: must
fact-type: run-reports-knowledge
about: {role: run, concept: check}
with: []
tightens: known-vulnerability-reported-by-the-check
---

OSV-Scanner reads every **lockfile** of the **repository**. It reads them in every **language**, development **dependencies** included, so the **check** reports each known **vulnerability** in any of them.

## Why

A lockfile the scanner skips ships its known vulnerabilities unseen, and a language checked some other way, or not at all, is held to another bar.

## Examples

```bash title="Avoid"
osv-scanner scan source --all-vulns --lockfile bun.lock
```

```bash title="Prefer"
osv-scanner scan source --all-vulns --recursive .
```
