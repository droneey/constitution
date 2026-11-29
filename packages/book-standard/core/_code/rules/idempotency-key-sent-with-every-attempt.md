---
level: must
fact-type: call-carries-value
about: {role: value, concept: idempotency-key}
with: []
tightens: null
---

Every **idempotency key** is sent with every **attempt** of its **intent**.

## Why

A key left off a retry makes that retry look new to its receiver, which then acts on it again.

## Examples

```pseudo title="Avoid"
function chargeWithRetry(order, context)
  try
    call payments.charge(order.total, { key: order.paymentKey }, context)
  catch PaymentUnavailableError
    wait(computeBackoffWithJitter({ attempt: 1 }))
    call payments.charge(order.total, {}, context)
```

```pseudo title="Prefer"
function chargeWithRetry(order, context)
  retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
    call payments.charge(order.total, { key: order.paymentKey }, context)
```
