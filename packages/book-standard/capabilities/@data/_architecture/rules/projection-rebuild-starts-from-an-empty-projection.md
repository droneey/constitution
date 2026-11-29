---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: projection-rebuild}
with: []
tightens: null
---

Every **projection's rebuild** starts from an empty **projection**, never over what it already holds.

## Why

A rebuild over a projection that holds its aggregates writes each at a version already stored, so every write does nothing and the shape the rebuild was run for never lands.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/rebuild-order-summaries.use-case
function createRebuildOrderSummaries({ orderRepository, orderSummaryProjection })
  return function(input, context)
    await writeEveryOrder(orderRepository, orderSummaryProjection, context)  # each write meets its own version and does nothing
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/rebuild-order-summaries.use-case
function createRebuildOrderSummaries({ orderRepository, orderSummaryProjection })
  return function(input, context)
    await orderSummaryProjection.clear(context)
    await writeEveryOrder(orderRepository, orderSummaryProjection, context)
```
