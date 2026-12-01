---
level: must
fact-type: run-reports-knowledge
about:
  role: run
  concept: check
with: []
tightens: dependency-free-of-known-vulnerabilities
---

Every OSV-Scanner scan, the **check**'s and any other, runs with `--all-vulns`, the scan of an image included.

## Why

Without `--all-vulns` the scan neither reports nor fails on the vulnerabilities it judges unimportant or never called, so a change that brings only those passes the check unseen.

## Examples

```bash title="Avoid"
osv-scanner scan source --recursive .
osv-scanner scan image shop-api:base
```

```bash title="Prefer"
osv-scanner scan source --all-vulns --recursive .
osv-scanner scan image --all-vulns shop-api:base
```
