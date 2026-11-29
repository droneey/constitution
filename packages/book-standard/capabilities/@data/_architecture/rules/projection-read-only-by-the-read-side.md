---
level: must
fact-type: code-reads-runtime-entity
about: {role: read, concept: projection}
with: []
tightens: null
---

Every **projection** is read only by the **adapters** of the **read side**'s **queries ports**.

## Why

A command that reads a projection decides on data that lags behind the write it is about to make — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, orderSummaryProjection })
  return function(input, context)
    let summary = await orderSummaryProjection.find(input.customerId, context)  # lags behind the write
    let placed = place(input.orderId, input.lines, summary.openOrderCount)

    await orderRepository.save(placed.order, [placed.event], context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let openOrderCount = await orderRepository.countOpenFor(input.customerId, context)
    let placed = place(input.orderId, input.lines, openOrderCount)

    await orderRepository.save(placed.order, [placed.event], context)
```
