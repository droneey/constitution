---
level: must
fact-type: failure-reaches-code
about: {role: failure, concept: transient-failure}
with: []
tightens: null
---

Every **transient failure** reaches its caller only once the level that retries it has no **retry** left or no **safe retry**.

## Why

A transient failure passed on before its retries are used up stacks the caller's retries on the callee's, and the caller retries what the callee was still retrying.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
    try
      call client.charge(convertToCharge(payment), context)
    catch error as RateLimitedError
      throw new PaymentUnavailableError({ cause: error })
```

```pseudo title="Prefer"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
    call client.charge(convertToCharge(payment), context)

  on retries spent with error
    throw new PaymentUnavailableError({ cause: error })
```
