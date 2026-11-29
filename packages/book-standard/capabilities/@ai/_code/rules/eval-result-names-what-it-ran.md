---
level: should
fact-type: eval-measures-model-task
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval**'s result names the **model snapshot**, the **settings** and the version of the **prompt** it ran with.

## Why

A score that does not say what produced it cannot be compared with the next, nor traced back when a regression appears.

## Examples

```text title="Avoid"
triage-ticket eval
score          0.86 ± 0.02
```

```text title="Prefer"
triage-ticket eval
model          writer-2025-06-01
settings       temperature 0.2, max output 50
prompt         triage-ticket v14
score          0.86 ± 0.02
```
