---
level: must
fact-type: value-has-measure
about: {role: value, concept: idempotency-key}
with: []
tightens: null
---

Every **idempotency key** the server keeps lives for a time the **API contract** declares.

## Why

A caller that does not know how long a key is kept cannot tell how long a retry stays safe, and a retry after the key was forgotten performs the write again.

## Examples

```text title="Avoid"
operation capturePayment
  input:  { orderId: OrderId, amount: Money, idempotencyKey: string }
```

```text title="Prefer"
operation capturePayment
  input:  { orderId: OrderId, amount: Money, idempotencyKey: string }
          idempotencyKey is kept 24 hours after its first request
```
