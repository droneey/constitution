---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every **event** by which a **saga** makes a **call** due makes one **attempt** at that **call**: the same **event** handed on again repeats that **attempt** and counts as no other.

## Why

An event handed on again after a lost acknowledgement or the reaction's own failure, counted as a new attempt, spends the limit the saga sets on attempts no participant needed, so a step is spent before it was tried as often as its limit allows.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, outcome, now)
  let attempt = saga.charge.attempts.size + 1
  return addAttempt(saga, Charge, attempt, outcome, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, attempt, outcome, now)
  if CheckoutSaga.containsAttempt(saga, Charge, attempt) then
    return { saga, events: [] }

  return addAttempt(saga, Charge, attempt, outcome, now)
```
