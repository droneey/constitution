---
level: should
fact-type: code-offers-code
about: {role: offered, concept: parse}
with: []
tightens: null
---

Every **parse** of an **operation**'s **unvalidated input** into its **operation input** is offered by the **surface** that offers that **operation**'s **use case**.

## Why

A parse not offered with its use case is written again by the next binding unit that cannot find it — parse, don't validate.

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
