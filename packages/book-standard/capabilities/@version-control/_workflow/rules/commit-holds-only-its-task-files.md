---
level: must
fact-type: activity-changes-artefact
about: {role: activity, concept: version-control-commit}
with: []
tightens: null
---

Every **version-control commit** holds only the **files** of its **task**, never whatever else lies in the **working copy**.

## Why

A version-control commit of whatever lies around carries a scratch file, a key or a build output into the repository history.

## Examples

```text title="Avoid"
fix: Round invoice totals to the cent

M invoices/totals
M invoices/__tests__/totals.test
A notes.txt
A .env.local
```

```text title="Prefer"
fix: Round invoice totals to the cent

M invoices/totals
M invoices/__tests__/totals.test
```
