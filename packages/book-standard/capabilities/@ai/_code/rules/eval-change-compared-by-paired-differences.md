---
level: should
fact-type: eval-measures-model-task
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **change** an **eval** measures is compared with its baseline as paired differences over the same **eval cases**.

## Why

Two scores compared whole carry the variance of every case between them, so a real difference drowns in it, where differences paired case by case cancel it.

## Examples

```pseudo title="Avoid"
let delta = candidate.score - baseline.score
let error = sqrt(candidate.standardError ^ 2 + baseline.standardError ^ 2)
```

```pseudo title="Prefer"
let differences = triageTicketEval.cases.map(evalCase =>
  candidate.getScore(evalCase) - baseline.getScore(evalCase))
let delta = mean(differences)
let error = standardError(differences)
```
