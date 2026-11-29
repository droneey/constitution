---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: write}
with: []
tightens: null
---

Every **write** a **saga participant** loses to a concurrent one reaches the **saga** as a **failed attempt**.

## Why

A participant that retries a lost write itself hides from the saga's state how often its step was tried, so the saga's limit on attempts no longer holds.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/payment-provider/payment.adapter
function charge(payment, context)
  retry up to 3 times on transient failure
    call client.charge(convertToCharge(payment), context)
```

```pseudo title="Prefer"
# payments/infrastructure/payment-provider/payment.adapter
function charge(payment, context)
  call client.charge(convertToCharge(payment), context)

# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeFailedAttempt(saga, now)
  if CheckoutSaga.checkHasRetryLeft(saga, Charge) then
    return makeDue(saga, Charge, now + computeBackoff(saga.charge.attempts.size))

  return spend(saga, Charge)
```
