---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: projection}
with: []
tightens: null
---

Every **projection** is rebuilt from what the **write side** stores, by a **command** of its **feature** that loads each **aggregate**, a bounded page at a time, through its **aggregate repository** and writes its **state**, at its **aggregate version**, through the **projection port**.

## Why

Events are handed on and then need not be kept, so a projection that only they could rebuild is lost when its shape changes, while what the write side stores outlives every hand-on and serves an aggregate stored as its events as well.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/rebuild-order-summaries.use-case
function createRebuildOrderSummaries({ eventArchive, orderSummaryProjection })
  return function(input, context)
    for event in await eventArchive.listAll(context)  # events handed on need not be kept
      await orderSummaryProjection.write(event, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/rebuild-order-summaries.use-case
function createRebuildOrderSummaries({ orderRepository, orderSummaryProjection })
  return function(input, context)
    let page = await orderRepository.readPage({ after: <absent>, limit: pageSize }, context)

    while page.orders is not empty
      for order in page.orders
        await orderSummaryProjection.writeState(order, context)

      page = await orderRepository.readPage({ after: page.last, limit: pageSize }, context)
```
