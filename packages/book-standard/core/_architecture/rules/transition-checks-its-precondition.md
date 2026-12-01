---
level: must
fact-type: function-decides-on-value
about:
  role: function
  concept: aggregate-transition
with: []
tightens: null
---

Every **aggregate transition** checks its **precondition** before it returns a **state**: the **starting transition** the creation's, each **aggregate move** the **stage** it starts from.

## Why

A precondition a caller checks is skipped by the next caller, so a move the business forbids from the stage the aggregate stands in goes through — the aggregate pattern.

## Examples

```pseudo title="Avoid"
# orders/domain/order/transitions/order.transitions
function ship(order, now)
  return {
    order: { ...order, status: Shipped },
    event: OrderShipped({ orderId: order.id, shippedAt: now }),
  }
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
function ship(order, now)
  if order.status is not Paid then
    throw new OrderNotPaidError({ orderId: order.id })

  return {
    order: { ...order, status: Shipped },
    event: OrderShipped({ orderId: order.id, shippedAt: now }),
  }
```
