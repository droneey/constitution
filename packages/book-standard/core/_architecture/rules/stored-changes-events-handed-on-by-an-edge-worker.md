---
level: must
fact-type: code-delivers-event
about: {role: event, concept: domain-event}
with: []
tightens: null
---

Every **domain event of a stored change** is handed to the **event port** only by an **edge worker**.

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
