---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: write
with: []
tightens: null
---

Every **write** to any of several stored records the **program** keeps consistent as one checks and moves a single **record's version** that stands for all of them together, such as the version of the record at their head.

## Why

A version per record of a set kept consistent as one lets two writers change two of its records, each passing its own check, into a state the set forbids — optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function writeLines(tx, order)
  for line in order.lines
    let changed = await tx.update(OrderLineSchema,
      { orderId: order.id, sku: line.sku, version: line.loadedVersion },
      convertToOrderLineRow(line))  # each line checked alone, the order's line limit by none

    if changed == 0 then
      throw new LostRaceError(order.id)
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function writeOrder(tx, order)
  let changed = await tx.update(OrderSchema,
    { id: order.id, version: order.loadedVersion },
    { version: order.version })

  if changed == 0 then
    throw new LostRaceError(order.id)

  await tx.replaceAll(OrderLineSchema, { orderId: order.id }, order.lines.map(convertToOrderLineRow))
```
