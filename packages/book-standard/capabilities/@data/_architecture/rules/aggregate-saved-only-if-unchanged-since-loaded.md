---
level: must
fact-type: occurrence-precedes-occurrence
about:
  role: later
  concept: aggregate-save
with: []
tightens: null
---

Every **aggregate repository** checks the **aggregate version** an **aggregate** was loaded at and stores the one its transitions reached, never setting either. A **save** of a new **aggregate** whose **identifier** or unique **value** the **store** already holds fails, never overwriting what is stored.

## Why

Two commands that load one aggregate, or each find an identifier or a value free, and save in turn lose the first one's change or wipe out the aggregate it stored without a trace, and a repository that checks the version the transitions reached, or sets one of its own, checks nothing of what the command loaded — optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function writeOrder(tx, order)
  let changed = await tx.update(OrderSchema,
    { id: order.id, version: order.version },
    { ...convertToOrderRow(order), version: order.version + 1 })  # checks the reached version, sets its own

  if changed == 0 then
    throw new LostRaceError(order.id)
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function writeOrder(tx, order)
  let changed = await tx.update(OrderSchema,
    { id: order.id, version: order.loadedVersion },
    { ...convertToOrderRow(order), version: order.version })

  if changed == 0 then
    throw new LostRaceError(order.id)
```
