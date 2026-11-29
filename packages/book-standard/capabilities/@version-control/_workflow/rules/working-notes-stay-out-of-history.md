---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: working-note}
with: []
tightens: null
---

Every **working note**, such as a plan, lives in the **working-notes folder**, ${parameter.working-notes-folder}/, never in the **repository history**. Exempt: a **working note** kept as an **entry of the decision record**.

## Why

Working notes are true for a day, and committed they mislead every later reader.

## Examples

```text title="Avoid"
tracked
  docs/plan-refunds.md
  src/refunds/refund.ts
```

```text title="Prefer"
tracked
  DECISIONS.md
  src/refunds/refund.ts

ignored
  local/plan-refunds.md
```
