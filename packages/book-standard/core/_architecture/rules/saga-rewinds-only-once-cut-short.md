---
level: must
fact-type: saga-compensates-step
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every **saga** makes a **rewind** only while it is **cut short**, never on a **failure** it may still retry nor on one whose **retries** are spent.

## Why

A rewind on a failure a retry may still clear undoes steps a second attempt would have completed, and one on spent retries undoes steps its operator could still have completed by reviving the spent one — the saga pattern.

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
