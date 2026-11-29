---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: call-outcome}
with: []
tightens: null
---

Every late or **repeated outcome** leaves its **saga**'s **state** as it is, yields no **event** and raises no **failure**. It neither spends its **reaction** nor holds back the **events** behind it.

## Why

A late outcome taken as news undoes a decision its saga already acted on, as a charge or a booking recorded as landed after its step was given up and compensated, a repeated one taken as news makes the next call due a second time, and either one raised as a failure, or one that spends its reaction or that its reaction waits on, holds every later event of its saga for an operator.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, attempt, outcome, now)
  return settleCharge(saga, attempt, outcome, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, attempt, outcome, now)
  if CheckoutSaga.checkIsSettled(saga, Charge, attempt) then
    return { saga, events: [] }

  return settleCharge(saga, attempt, outcome, now)
```
