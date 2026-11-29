---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: commit-subject}
with: []
tightens: null
---

Every **version-control commit**'s **subject** says what its **change** does. It never names the **files** the **change** touched, and is never a placeholder such as “update”, “wip” or “fix stuff”.

## Why

A subject that names files or says “update” repeats what the diff lists, so the repository history holds no line that says what the change means, and whoever searches or bisects it must read every diff.

## Examples

```text title="Avoid"
fix: Update invoices/totals and invoices/__tests__/totals.test
```

```text title="Prefer"
fix: Round invoice totals to the cent
```
