---
level: should
fact-type: eval-holds-eval-case
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval** repeats each **eval case** until run-to-run variation adds at most a bound the project sets to its **score**'s standard error.

## Why

A language model answers differently from one run to the next, so a case run once passes or fails by chance, while repeats leave the spread between cases as it is, which only more cases narrow.

## Examples

```pseudo title="Avoid"
let result = runEval(triageTicketEval, { repeatsPerCase: 1 })
```

```pseudo title="Prefer"
let maxRunToRunError = 0.01
let repeatsPerCase = 1
let result = runEval(triageTicketEval, { repeatsPerCase })

while result.withinCaseStandardError > maxRunToRunError
  repeatsPerCase = repeatsPerCase * 2
  result = runEval(triageTicketEval, { repeatsPerCase })
```
