---
level: must
fact-type: code-delivers-event
about: {role: event, concept: domain-event}
with: []
tightens: null
---

Every **domain event of a stored change** is handed on only once the **write** that keeps the change commits.

## Why

An event handed on before its change is kept announces what may never happen — the domain event pattern.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
let { order, events } = Order.place(input.orderId, input.lines)

call orderRepository.save(order, events, context)

# orders/infrastructure/database/outbox-relay
for entry in call client.listOutboxEntries({ isolation: ReadUncommitted, limit: BATCH_SIZE })
  call eventPort.handOn(convertToEvent(entry), context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
let { order, events } = Order.place(input.orderId, input.lines)

call orderRepository.save(order, events, context)

# orders/infrastructure/database/outbox-relay
for entry in call client.listCommittedOutboxEntries({ limit: BATCH_SIZE })
  call eventPort.handOn(convertToEvent(entry), context)
```
