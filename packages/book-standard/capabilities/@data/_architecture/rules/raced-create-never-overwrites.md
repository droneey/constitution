---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: aggregate-save}
with: []
tightens: null
---

Every **save** of a new **aggregate** whose **identifier** or unique **value** the **store** already holds fails, never overwriting what is stored.

## Why

Two commands that each find an identifier or a value free both save, and a create that overwrites wipes out the aggregate the first one stored — optimistic concurrency control.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function insertOrder(tx, order)
  await tx.upsert(OrderSchema, convertToOrderRow(order))  # overwrites an order stored meanwhile
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function insertOrder(tx, order)
  try
    await tx.insert(OrderSchema, convertToOrderRow(order))
  catch UniqueViolation as violation
    throw new LostRaceError(order.id, { cause: violation })
```
