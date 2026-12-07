---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: formal-model
with: []
tightens: null
---

Every **formal model** is explored by a **tool** that walks the **states** it reaches from its start, every one of them within a bound on its steps or those of many random **runs**, and fails on the first **state** that breaks an **invariant**. A **case** that walks one scripted path explores none of the others.

## Why

A model that is only parsed and type-checked, or walked along the paths its cases script, proves nothing its author did not already think of, so the interleaving it was written to find stays unfound while the model reads as proof.

## Examples

```text title="Avoid"
check
  parse the refunds model
  case: request, approve, pay out  →  no order refunded more than its total
```

```text title="Prefer"
check
  parse the refunds model
  explore the refunds model: 100 random runs of up to 20 steps
    each state  →  no order refunded more than its total
```
