---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: transaction
with: []
tightens: null
---

No **transaction** of the **program**'s **store** is open while the **program** calls another system: what the **stored change** needs from outside is asked before the **transaction** opens, and what it sets off outside runs after it commits.

## Why

A call made inside a transaction is not rolled back with it, so a rollback leaves its effect orphaned at the other side, and the transaction holds its locks for as long as the other side takes to answer.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)
    await searchIndex.put(convertToOrderDocument(order), context)  # another system, inside the transaction
  , { signal: context.signal })
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)
    await tx.insertAll(OutboxSchema, events.map(convertToOutboxRow))
  , { signal: context.signal })
```
