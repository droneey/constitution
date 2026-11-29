---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: projection-rebuild}
with: []
tightens: null
---

Every **projection's rebuild** takes the **events** of the **projection** it builds from the position its **event** stream held as the rebuild began, through a subscription of its own that takes none until the rebuild is done. The **events** are handed on by the stream, such as the **event outbox**'s **relay** or a broker, and none waits in the **program**'s memory.

## Why

A subscription that starts after the rebuild began misses the events in between for good, while one that buffers them in memory loses them when the program stops mid-rebuild, and a replay from the start position is harmless, since a projection write at an old version does nothing.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-summary-rebuild
await rebuildOrderSummaries({ into: "order_summaries_v2" }, context)

relay.subscribe("order-summaries-v2", { from: await relay.readPosition() }, writeToV2)  # misses what came during the rebuild
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-summary-rebuild
let start = await relay.readPosition()

await rebuildOrderSummaries({ into: "order_summaries_v2" }, context)

relay.subscribe("order-summaries-v2", { from: start }, writeToV2)
```
