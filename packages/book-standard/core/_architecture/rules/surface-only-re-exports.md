---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: surface
with: []
tightens: null
---

Every **surface** that is a **file** only re-exports, a **further published entry** included.
It holds no **declaration** and no logic.

## Why

A surface that declares becomes a room of its own,
beside the tree that already holds what it offers.

## Examples

```pseudo title="Avoid"
# features/orders/<surface>
export { placeOrder } from "./application/use-cases"
export { OrderStatus } from "./domain/order/value-objects"

function computeOrderTotal(order)
  return sum(order.lines)
```

```pseudo title="Prefer"
# features/orders/<surface>
export { placeOrder } from "./application/use-cases"
export { OrderStatus } from "./domain/order/value-objects"
export { computeOrderTotal } from "./domain/order/entities"
```
