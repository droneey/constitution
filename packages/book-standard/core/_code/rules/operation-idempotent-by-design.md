---
level: must
fact-type: operation-is-idempotent
about: {role: operation, concept: operation}
with: []
tightens: null
---

Every **operation** that may be repeated is idempotent.

## Why

Networks retry and users click twice, so an operation that is not idempotent charges, sends or creates a second time — an idempotency key.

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
