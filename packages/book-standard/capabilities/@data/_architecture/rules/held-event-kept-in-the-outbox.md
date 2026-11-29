---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: held-event}
with: []
tightens: null
---

While the **program**'s **event outbox** has a **direct relay**, every **held event** stays in its **outbox entry**, which is marked held for the **reaction** it is held for, and the **relay** hands it to that **reaction** no more until the **operator**'s **command** does.

## Why

A held event moved out of the event outbox, or kept only in the edge worker's memory or log, leaves no record the operator's command can hand on again or give up, and an entry with no mark is handed on again at the next pass of the relay.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
function holdForOperator(tx, entry, reaction, failure)
  logger.error("event held", { entryId: entry.id, reaction, failure })
  await tx.delete(OutboxSchema, entry.id)  # nothing left to hand on again
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
function holdForOperator(tx, entry, reaction, failure)
  await tx.insert(OutboxHoldSchema, {
    entryId: entry.id,
    reaction,
    cause: describeFailure(failure),
    attempts: entry.attempts
  })
```
