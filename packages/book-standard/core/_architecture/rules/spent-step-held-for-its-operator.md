---
level: must
fact-type: code-holds-occurrence-for-participant
about:
  role: held
  concept: saga-step
with: []
tightens: null
---

Every **spent** **saga's step**, **compensation** or **reaction** is held until its **operator** revives it or gives it up, never dropped or retried. A step or **compensation** is held in its **saga**'s **state** and revived or given up through a **command** of its **composition module**. A **reaction** is held as its **event** still unhandled, kept by its **edge worker** where the **program** stores the change and otherwise carried whole in the **fault reporter**'s report of it. The **unit** that finds it **spent** reports it to the **operator** through the **fault reporter**: for a step or **compensation**, the **reaction** whose record spends it; for a **reaction**, the **edge worker** that holds its **event** or, for an **unstored change**, the **use case** that hands its **event** on. A **give-up** of a **pending** step or **compensation** whose **event** its **edge worker** holds gives up that **event** in the same **command**.

## Why

A step dropped once its retries ran out leaves the saga looking finished while part of it never happened, one held in silence waits for ever, and one given up while its event stays held blocks the compensations the give-up calls for, since only an operator can decide what retries could not.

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
