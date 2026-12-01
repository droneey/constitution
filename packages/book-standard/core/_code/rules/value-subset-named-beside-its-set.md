---
level: must
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: constant
with: []
tightens: null
---

Every subset of a declared **set** of **values** is a named **constant** beside the **set**. Every other **literal** with a meaning in **production code**, such as a limit, a threshold or a **name** something is looked up by, a **setting**'s, a **secret**'s or a cache entry's, is a named **constant**. Exempt: from the second sentence, zero, one and an empty **value**.

## Why

A subset spelled out at each use is updated in only some of them when the set changes, and its meaning is guessed again at each.

## Examples

```pseudo title="Avoid"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Placed, Paid, Shipped, Delivered }

# orders/application/use-cases/commands/cancel-order.use-case
if order.status in [OrderStatus.Shipped, OrderStatus.Delivered] then
  throw new OrderAlreadyShippedError({ orderId: order.id })
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/order-status.value-object
enum OrderStatus { Placed, Paid, Shipped, Delivered }

const DISPATCHED_STATUSES = [OrderStatus.Shipped, OrderStatus.Delivered]

# orders/application/use-cases/commands/cancel-order.use-case
if order.status in DISPATCHED_STATUSES then
  throw new OrderAlreadyShippedError({ orderId: order.id })
```
