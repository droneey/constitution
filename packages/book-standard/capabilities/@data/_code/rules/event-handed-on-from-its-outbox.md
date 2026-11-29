---
level: must
fact-type: code-delivers-event
about: {role: event, concept: stored-change-event}
with: []
tightens: null
---

Every **event of a stored change** is handed on from its **event outbox**, never from memory.

## Why

An event handed on from memory after the commit is lost when the program stops between the two, while an entry the commit wrote outlives that stop — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)
  , { signal: context.signal })

  await broker.publishAll(events.map(convertToMessage))  # lost if the program stops first
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)
    await tx.insertAll(OutboxSchema, events.map(convertToOutboxRow))
  , { signal: context.signal })
```
