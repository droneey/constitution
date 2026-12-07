---
level: must
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: projection
with: []
tightens: null
---

Every **projection** is rebuilt from what the **write side** stores, never only from its **events**. The rebuild is a **command** of its **feature** that loads each **aggregate**, a bounded page at a time, through its **aggregate repository** and writes its **state**, at its **aggregate version**, through the **projection port**. Every **write** to a **projection** takes effect only when its **aggregate version** is newer than the one the **projection** holds of that **aggregate**. Every **projection's rebuild** starts from an empty **projection**, never over what it already holds. No **query** is answered from a **projection** half rebuilt, and no **event** the **projection** takes while it is rebuilt is lost to it.

## Why

Events need not be kept, a projection written twice counts twice, one emptied in place answers with half its rows, and one fed while it is rebuilt misses changes for good — event-sourced projections and blue-green rebuilds.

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
