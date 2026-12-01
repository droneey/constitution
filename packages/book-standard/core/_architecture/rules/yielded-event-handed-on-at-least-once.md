---
level: must
fact-type: code-delivers-event
about:
  role: event
  concept: domain-event
with: []
tightens: null
---

Every **domain event** is handed on at least once and never dropped, through a transactional outbox where its change is stored. A **domain event** of a **stored change** is handed to the **event port** only by an **edge worker**, which takes it from the **write** that kept it with the change once that **write** commits, never from memory, and nothing that reacts to it runs inside the **transaction** that saves the change. One of an **unstored change** is handed to the **event port** only by the **use case** that yielded it, once that **use case** has made its change. The **unit** that hands it on stops only once each receiver has taken it, what reacts to it within the **program** by running without a **failure** and, in a message, a broker by confirming that it holds it, or holds it for its **operator** once the **retries** of what reacts to it ran out or it met a **failure** no **retry** clears. Each **aggregate**'s **events** reach each **reaction** in the order its transitions yielded them, so one held for its **operator** holds back those after it.

## Why

An event handed on apart from the write that kept it, before that write commits, or dropped when its receiver fails is lost or announces a change never kept, leaving every reaction to it, a saga's among them, undone or acting on what rolled back — the transactional outbox.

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
