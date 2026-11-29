---
level: should
fact-type: change-includes-artefact
about: {role: change, concept: bug-fix}
with: []
tightens: null
---

Every **bug fix** ships with a **case** that reproduces the bug.

## Why

A bug fixed without its own case may not be fixed, and can come back unseen.

## Examples

```text title="Avoid"
fix: Round the tax of each invoice line

M invoices/domain/invoice-total
```

```text title="Prefer"
fix: Round the tax of each invoice line

M invoices/domain/invoice-total
M invoices/domain/__tests__/invoice-total.test
  + should round the tax per line when the invoice has many lines
```
