---
level: must
fact-type: saga-compensates-step
about:
  role: saga
  concept: saga
with: []
tightens: null
---

While a **saga** is **cut short**, it compensates each of its **compensable steps** that **may have landed** and makes only **compensations** due. It makes a **rewind** at no other time, neither on a **failure** it may still retry nor on one whose **retries** are spent. It never compensates its **pivot**, one **given up** with its outcome unknown included, a **retryable step**, a refused step or a step still **planned**. Once its **pivot** has landed, it runs each **retryable step** until it lands or its **operator** gives it up, and never gives one up itself. It makes its **compensations** due one at a time, the latest step's first, each only once the one made due before it has landed or is **given up**. Each **compensation** is a **command** of the **feature** whose step it undoes, and changes nothing and raises no **failure** where that step never landed.

## Why

Undoing too little leaves a seat held for an order never placed, undoing too much or too early takes back what the business counts as done, and undoing out of order or all at once leaves a later step standing on what was undone — the compensating transaction pattern, with Richardson's pivot and retryable steps.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeFailedAttempt(saga, now)
  return makeDue(saga, ReleaseStock, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeFailedAttempt(saga, now)
  if CheckoutSaga.checkHasRetryLeft(saga, Charge) then
    return makeDue(saga, Charge, now + computeBackoff(saga.charge.attempts.size))

  return spend(saga, Charge)

function recordChargeRefused(saga, now)
  return makeDue(refuse(saga, Charge), ReleaseStock, now)
```
