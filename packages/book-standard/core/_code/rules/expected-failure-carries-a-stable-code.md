---
level: should
fact-type: failure-carried-by-value
about:
  role: failure
  concept: expected-failure
with: []
tightens: null
---

Every **expected failure** carries a stable code a caller branches on. It carries details that say what to do.

## Why

A caller with no stable code to branch on reads the failure's shape or its message and breaks when either changes, and one with no details is left to guess what to do.

## Examples

```pseudo title="Avoid"
# orders/domain/order/errors/order-not-found.error
class OrderNotFoundError extends Error
  message = "Order not found"
```

```pseudo title="Prefer"
# orders/domain/order/errors/order-not-found.error
class OrderNotFoundError extends Error
  code = "order.not-found"
  orderId: OrderId
```
