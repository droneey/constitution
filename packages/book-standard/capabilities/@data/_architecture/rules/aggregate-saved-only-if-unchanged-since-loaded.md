---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: aggregate-save}
with: []
tightens: null
---

Every **save** that stores the **state** of a stored **aggregate** lands only while the stored **aggregate version** is still the one the **aggregate** was loaded at. Every **aggregate repository** checks the **aggregate version** the **aggregate** carries from its load and stores the one it carries from its transitions, never setting either itself.

## Why

Two commands that load one aggregate and save it in turn lose the first one's change without a trace, and a repository that checks the version the transitions reached, or sets one of its own, checks nothing of what the command loaded — optimistic concurrency control.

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
