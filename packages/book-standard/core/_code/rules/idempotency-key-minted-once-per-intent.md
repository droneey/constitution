---
level: must
fact-type: value-derived-from-value
about: {role: derived, concept: idempotency-key}
with: []
tightens: null
---

Every **idempotency key** is minted once per **intent**.

## Why

A key minted for each attempt makes every retry look new to its receiver, which then acts on it again.

## Examples

```pseudo title="Avoid"
function chargeWithRetry(order, context)
  retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
    call payments.charge(order.total, {
      key: createIdempotencyKey(),
    }, context)
```

```pseudo title="Prefer"
function chargeWithRetry(order, context)
  let key = createIdempotencyKey()

  retry up to MAX_CHARGE_ATTEMPTS times, with backoff, on transient failure
    call payments.charge(order.total, { key }, context)
```
