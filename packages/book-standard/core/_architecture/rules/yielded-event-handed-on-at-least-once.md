---
level: must
fact-type: code-delivers-event
about: {role: event, concept: domain-event}
with: []
tightens: null
---

Every **domain event** is handed on at least once and never dropped: the **unit** that hands it on stops only once every **reaction** to it has run, raising no **failure**, or holds it for its **operator**.

## Why

An event dropped leaves every reaction to it undone, a saga's among them, whose next call that event was to make — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
for entry in call client.listCommittedOutboxEntries({ limit: BATCH_SIZE })
  try
    call eventPort.handOn(convertToEvent(entry), context)
  catch error
    reportFault(error)

  call client.markHandedOn(entry.id)
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
for entry in call client.listCommittedOutboxEntries({ limit: BATCH_SIZE })
  try
    call eventPort.handOn(convertToEvent(entry), context)
    call client.markHandedOn(entry.id)
  catch error
    call holdOrRetry(entry, error, context)
```
