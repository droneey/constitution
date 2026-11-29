---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: dependency}
with: []
tightens: dependency-licence-on-the-allowlist
---

Every **dependency** a **lockfile** names has its **licence** checked by OSV-Scanner against the project's allowlist. A **licence** off it is a **finding**.

## Why

A licence nobody checks enters with the update that brings it in, and the project learns of the obligation only once what it shipped is bound by it.

## Examples

```bash title="Avoid"
osv-scanner scan source --all-vulns --recursive .
```

```bash title="Prefer"
osv-scanner scan source --all-vulns --recursive --licenses="MIT,Apache-2.0,BSD-2-Clause,BSD-3-Clause,ISC" .
```
