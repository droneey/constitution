---
level: must
fact-type: code-delivers-event
about: {role: sender, concept: edge-worker}
with: []
tightens: null
---

Every **edge worker** takes the **domain event of a stored change** from the **write** that kept it with the change.

## Why

An event the use case hands on apart from the write that kept it is lost, or announced for a change never kept, when the program stops between the two — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
let { order, events } = Order.cancel(found, input.reason)

call orderRepository.save(order, context)
call eventPort.handOn(events, context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
let { order, events } = Order.cancel(found, input.reason)

call orderRepository.save(order, events, context)

# orders/infrastructure/database/outbox-relay
for entry in call client.listCommittedOutboxEntries({ limit: BATCH_SIZE })
  call eventPort.handOn(convertToEvent(entry), context)
  call client.markHandedOn(entry.id)
```
