---
level: must
fact-type: activity-precedes-activity
about: {role: later, concept: version-control-commit}
with: []
tightens: null
---

No **version-control commit** made in a **clone** bypasses the **commit hooks**. Exempt: the **release automation**'s **release commit**, and a **version-control commit** of an **update bot**.

## Why

A bypassed hook lets through exactly the version-control commit the hook exists to stop, while a version-control commit made outside every clone runs no hook, and reaches the main line only inside a joined commit whose message is checked before the merge.

## Examples

```text title="Avoid"
$ commit, skipping the hooks
  fix: Round invoice totals to the cent
recorded c4
```

```text title="Prefer"
$ commit
  fix: Round invoice totals to the cent
hook: lint failed at invoices/totals:12
fix the finding, stage it, commit again
```
