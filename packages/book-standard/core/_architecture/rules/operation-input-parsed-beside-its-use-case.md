---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: parse
with: []
tightens: null
---

Every **parse** of an **operation**'s **unvalidated input** into its **operation input** sits beside
that **operation**'s **use case**.

## Why

A parse kept away from its use case is not found where the operation is read — parse,
don't validate.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function parseCancelOrderInput(unvalidated)
  return { orderId: OrderId.create(unvalidated.orderId) }

# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  ...
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function parseCancelOrderInput(unvalidated)
  return { orderId: OrderId.create(unvalidated.orderId) }

function createCancelOrder({ orderRepository })
  ...

# orders/application/use-cases/<surface>
export { createCancelOrder, parseCancelOrderInput } from "./commands/cancel-order.use-case"
```
