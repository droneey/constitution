---
level: must
fact-type: function-returns-value
about:
  role: function
  concept: aggregate-move
with: []
tightens: null
---

When an **aggregate move** is repeated after it took effect,
it returns the same **state** and no **event**.
Exempt: a repeat a **rule of the business** refuses.

## Why

A move repeated by a retry that changes the state again
or yields a second event turns every retry of a command into a second change,
and a deposit taken for a repeat by its amount alone drops a second real one —
Helland's idempotence, the idempotency key and Richardson's idempotent consumer.
Confirming an order again is a repeat, and so is a deposit made again under its intent's identifier,
while a deposit under a new identifier is a new move.

## Examples

```pseudo title="Avoid"
# orders/domain/order/transitions/order.transitions
function confirm(order, now)
  if order.status is not Placed and order.status is not Confirmed then
    throw new OrderNotPlacedError({ orderId: order.id })

  return {
    order: { ...order, status: Confirmed, version: order.version + 1 },
    event: OrderConfirmed({ orderId: order.id, confirmedAt: now }),
  }
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
function confirm(order, now)
  if order.status is Confirmed then
    return { order, event: <absent> }

  if order.status is not Placed then
    throw new OrderNotPlacedError({ orderId: order.id })

  return {
    order: { ...order, status: Confirmed, version: order.version + 1 },
    event: OrderConfirmed({ orderId: order.id, confirmedAt: now }),
  }
```
