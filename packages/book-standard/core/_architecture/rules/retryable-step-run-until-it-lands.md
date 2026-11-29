---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: retryable}
with: []
tightens: null
---

Once its **pivot** is **landed**, every **saga** runs each **retryable step** until it is **landed** or its **operator** gives it up, and never gives one up itself.

## Why

A saga that gives up a retryable step leaves undone what the business counts as owed once the pivot landed, as a receipt for a charge that went through or the keys for a lease that was signed — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordReceiptFailedAttempt(saga, now)
  if not CheckoutSaga.checkHasRetryLeft(saga, SendReceipt) then
    return giveUp(saga, SendReceipt)

  return makeDue(saga, SendReceipt, now + computeBackoff(saga.sendReceipt.attempts.size))
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordReceiptFailedAttempt(saga, now)
  if not CheckoutSaga.checkHasRetryLeft(saga, SendReceipt) then
    return spend(saga, SendReceipt)

  return makeDue(saga, SendReceipt, now + computeBackoff(saga.sendReceipt.attempts.size))
```
