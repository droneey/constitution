---
level: must
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: projection
with: []
tightens: null
---

Every **projection** is rebuilt from what the **write side** stores, never only from its **events**. The rebuild is a **command** of its **feature** that loads each **aggregate**, a bounded page at a time, through its **aggregate repository** and writes its **state**, at its **aggregate version**, through the **projection port**. Every **write** to a **projection** takes effect only when its **aggregate version** is newer than the one the **projection** holds of that **aggregate**. While its **queries** are served, a **projection's rebuild** fills a new **store** beside the live one, which goes on answering them and taking its **events** until the **projection's switch**. While the rebuild runs, it alone writes what it builds, and that **projection**'s **events** wait, in order, at a subscription of its own from the position its stream held as the rebuild began, none waiting in the **program**'s memory. Every **projection's rebuild** starts from an empty **projection**, never over what it already holds. Exempt: from the fourth sentence, the rebuild of a **projection** whose **queries** are answered as unavailable while it runs.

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
