---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: saga-call}
with: []
tightens: null
---

Every **saga's call** is retried only by its **saga**, never by the **participant** or the **adapter** beneath it. Exempt: a **saga's call** made again when an **edge worker** hands its **reaction** the **event** again after a **failure** of the **reaction**'s own that a later **run** might not meet again.

## Why

A retry beneath the saga multiplies the saga's own attempts and hides from its state how often a step was tried, so its limit no longer holds, while an event handed on again repeats the same attempt and retries only the reaction's own failure, which the reaction never shares with its step.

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
