---
level: must
fact-type: activity-reports-quality
about: {role: quality, concept: score}
with: []
tightens: null
---

Every **eval**'s **score** is reported with its standard error, clustered where **eval cases** share a source.

## Why

A score with no error bar cannot tell a real change from the noise of the language model, so a change passes or fails by chance.

## Examples

```text title="Avoid"
triage-ticket eval
score          0.86
```

```text title="Prefer"
triage-ticket eval
score          0.86 ± 0.02
error          standard error, clustered by ticket thread
```
