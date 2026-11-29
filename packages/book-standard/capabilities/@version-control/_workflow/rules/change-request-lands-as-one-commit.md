---
level: must
fact-type: activity-changes-artefact
about: {role: activity, concept: change-request}
with: []
tightens: null
---

Every **change request** reaches the **main line** as its **joined commit** alone. No **version-control commit** made as work in progress or as a fix-up reaches the **main line**.

## Why

One version-control commit per change keeps the main line readable and revertible change by change, and a version-control commit of work in progress there is a state nobody meant to ship.

## Examples

```text title="Avoid"
main
  e5  wip
  f6  fix typo
  g7  feat: Add partial refunds
```

```text title="Prefer"
main
  g7  feat: Add partial refunds (#140)
```
