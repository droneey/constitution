---
level: must
fact-type: code-delivers-event
about: {role: event, concept: stored-change-event}
with: []
tightens: null
---

Every **event of a stored change** is handed on, at least once, until each **receiver** takes it: what reacts to it within the **program**, which takes it by running without a **failure**, or, in a message, a broker, which takes it by confirming that it holds it. Exempt: a **held event**, once the **retries** of what reacts to it ran out or it met a **failure** no **retry** clears.

## Why

An event handed on once and dropped when its receiver fails never reaches it, one promised to arrive once is handed on again after every lost acknowledgement all the same, and a relay that waits for receivers behind a broker waits for ever, since only the broker answers it — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
function relayOnce(client, broker)
  for entry in await client.listCommittedOutboxEntries({ limit: batchSize })
    await client.markHandedOn(entry.id)
    broker.publish(entry.message)  # never confirmed, never handed on again
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
function relayOnce(client, broker)
  for entry in await client.listCommittedOutboxEntries({ limit: batchSize })
    await broker.publishConfirmed(entry.message)
    await client.markHandedOn(entry.id)
```
