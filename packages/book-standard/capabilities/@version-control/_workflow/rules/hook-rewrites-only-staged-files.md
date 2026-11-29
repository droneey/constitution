---
level: must
fact-type: artefact-reaches-artefact
about: {role: reacher, concept: commit-hook}
with: []
tightens: null
---

Every **commit hook** that formats rewrites only the **staged files**.

## Why

A hook that touches unstaged files mixes work in progress into the version-control commit.

## Examples

```text title="Avoid"
staged:    invoices/totals
unstaged:  refunds/refund

hook: format every file of the project
  rewrote invoices/totals, refunds/refund
```

```text title="Prefer"
staged:    invoices/totals
unstaged:  refunds/refund

hook: format the staged files
  rewrote invoices/totals
```
