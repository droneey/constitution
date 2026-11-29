---
level: should
fact-type: activity-gives-knowledge
about: {role: activity, concept: change-request}
with: []
tightens: null
---

Wherever the project tracks its work in **tracked issues**, every **change request**'s **description** names the **tracked issue** it closes. Exempt: a **change request** of an **update bot**.

## Why

A change request with no tracked issue cannot be traced to the need it answers, and its tracked issue stays open after it ships.

## Examples

```text title="Avoid"
fix: Round invoice totals to the cent

Totals of three or more lines were off by a cent.
```

```text title="Prefer"
fix: Round invoice totals to the cent

Totals of three or more lines were off by a cent.

Closes #131
```
