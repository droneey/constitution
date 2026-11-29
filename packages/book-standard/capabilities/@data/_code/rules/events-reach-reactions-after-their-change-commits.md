---
level: must
fact-type: code-delivers-event
about: {role: event, concept: stored-change-event}
with: []
tightens: null
---

Every **event of a stored change** reaches what reacts to it only after that **stored change** commits, and nothing that reacts to it runs inside the **transaction** that saves the **stored change**.

## Why

Work that reacts before the commit, or inside the saving transaction, acts on a change that may still roll back, and its effect then stands for a change the store never holds — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)

    for event in events
      await eventPort.publish(event, context)  # reactions run before the commit
  , { signal: context.signal })
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
save: function(order, events, context)
  await client.transaction(function(tx)
    await writeOrder(tx, order)
    await tx.insertAll(OutboxSchema, events.map(convertToOutboxRow))
  , { signal: context.signal })

# orders/infrastructure/database/outbox-relay
function relayOnce(client, eventPort, context)
  for entry in await client.listCommittedOutboxEntries({ limit: batchSize })
    await eventPort.publish(convertToEvent(entry), context)
    await client.markHandedOn(entry.id)
```
