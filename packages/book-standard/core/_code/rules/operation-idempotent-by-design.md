---
level: must
fact-type: operation-is-idempotent
about:
  role: operation
  concept: operation
with: []
tightens: null
---

Every **operation** that may be repeated is idempotent.
Its repeat is told by an **idempotency key** minted once per **intent**
and sent with every **attempt**, or by the **identifier** of what it creates,
derived from that **intent**.

## Why

Networks retry and users click twice, so an operation that is not idempotent charges,
sends or creates a second time, and a key minted per attempt,
left off a retry or an identifier minted afresh makes the repeat look new to its receiver —
an idempotency key.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/pay-order.use-case
function createPayOrder({ orderRepository, payments })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    call payments.charge(order.total, {
      key: createIdempotencyKey(),
    }, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/pay-order.use-case
function createPayOrder({ orderRepository, payments })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    call payments.charge(order.total, {
      key: order.paymentKey,
    }, context)
```
