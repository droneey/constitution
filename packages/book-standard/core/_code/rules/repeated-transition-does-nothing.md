---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: repeated-transition
with: []
tightens: null
---

Every **repeated transition** changes nothing and runs none of its **effects** again.

## Why

A transition repeated after it took effect runs its effects again, such as a second notice or a second charge, while an adding transition told from the next by its input alone drops a real second deposit as a repeat.

## Examples

```pseudo title="Avoid"
function ship(order)
  return {
    order: order with { status: Shipped },
    events: [OrderShipped({ orderId: order.id })],
  }
```

```pseudo title="Prefer"
function ship(order)
  if order.status is Shipped then
    return { order, events: [] }

  return {
    order: order with { status: Shipped },
    events: [OrderShipped({ orderId: order.id })],
  }
```
