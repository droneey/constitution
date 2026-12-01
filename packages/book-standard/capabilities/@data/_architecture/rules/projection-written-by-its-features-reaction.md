---
level: should
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: projection
with: []
tightens: null
---

Every **projection** a **feature** keeps is written only by the **feature**'s own **reaction** to its **events**, a **command** that writes through a **projection port**, or by the **command** that rebuilds it from what the **write side** stores.

## Why

A projection written by the command that made the change ties the write to the reads' store, and one written by another feature's code changes whenever that feature does — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, orderSummaryProjection })
  return function(input, context)
    let placed = place(input.orderId, input.lines)

    await orderRepository.save(placed.order, [placed.event], context)
    await orderSummaryProjection.write(placed.event, context)  # the command writes the reads' store
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let placed = place(input.orderId, input.lines)

    await orderRepository.save(placed.order, [placed.event], context)

# orders/application/use-cases/commands/project-placed-order.use-case
function createProjectPlacedOrder({ orderSummaryProjection })
  return function(event: OrderPlaced, context)
    await orderSummaryProjection.write(event, context)
```
