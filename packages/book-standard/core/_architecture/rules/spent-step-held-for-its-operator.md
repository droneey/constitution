---
level: must
fact-type: code-holds-occurrence-for-participant
about: {role: held, concept: saga-step}
with: []
tightens: null
---

While a **saga's step**, a **compensation** or a **reaction** is **spent**, it is held until its **operator** revives it or gives it up, never dropped or retried meanwhile. A **saga's step** or **compensation** is held in its **saga**'s **state**, and its **operator** revives it or gives it up through a **command** of its **composition module**.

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
