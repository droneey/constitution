---
level: must
fact-type: code-holds-occurrence-for-participant
about: {role: holder, concept: edge-worker}
with: []
tightens: null
---

While a **reaction** is **spent**, it is held as its **event** still unhandled, kept by its **edge worker** where the **program** stores the change and otherwise carried whole in the **fault reporter**'s report of it, until its **operator** hands it on again or gives it up.

## Why

A step dropped once its retries ran out leaves the saga or the reaction looking finished while part of it never happened, and one retried on its own repeats a failure no retry clears, since only an operator can decide what retries could not.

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
