---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: name}
with: []
tightens: null
---

Every **event**'s **name** says what happened, in the past tense.

## Why

An event named in the imperative reads as an order to act, so a reader takes a fact that already happened for a request that may still be rejected.

## Examples

```pseudo title="Avoid"
# orders/domain/order/transitions/order.transitions
type ShipOrder = { orderId: OrderId }

function ship(order)
  return { state: order with { status: Shipped },
           event: ShipOrder(order.id) }
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
type OrderShipped = { orderId: OrderId }

function ship(order)
  return { state: order with { status: Shipped },
           event: OrderShipped(order.id) }
```
