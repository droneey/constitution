---
level: must
fact-type: code-delivers-event
about: {role: event, concept: event}
with: []
tightens: null
---

Every **aggregate**'s **events** reach each **reaction** in the order its transitions yielded them. An **event** reaches a **reaction** only once every earlier **event** of the same **aggregate** has run for it, so one held for its **operator** holds back those after it.

## Why

A reaction that takes a later event first acts on a state the aggregate has already left, as a read model that shows a cancelled order as placed again or a returned book as still on loan — the transactional outbox, relayed in order.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
let entries = call client.listCommittedOutboxEntries({ limit: BATCH_SIZE })

runConcurrently(entries, MAX_CONCURRENT, function(entry)
  call eventPort.handOn(convertToEvent(entry), context)
)
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
let entries = call client.listCommittedOutboxEntries({
  limit: BATCH_SIZE,
  orderBy: [aggregateId, sequence],
  skipAggregatesWithHeldEntries: true,
})

runConcurrently(groupBy(entries, aggregateId), MAX_CONCURRENT, function(aggregateEntries)
  for entry in aggregateEntries
    call eventPort.handOn(convertToEvent(entry), context)
)
```
