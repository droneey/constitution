---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: revive}
with: []
tightens: null
---

Every **revival** of a **spent** step or **compensation** counts its **attempts** afresh.

## Why

A revival that keeps the count of attempts spent spends the step again at its next failure, so the operator's revival buys no retry — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function spend(saga, step)
  return giveUp(saga, step)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function spend(saga, step)
  return changePhase(saga, step, Spent)

function revive(saga, step, now)
  if saga[step].phase is not Spent then
    throw new StepNotSpentError({ checkoutId: saga.id, step })

  return makeDue(resetAttempts(saga, step), step, now)
```
