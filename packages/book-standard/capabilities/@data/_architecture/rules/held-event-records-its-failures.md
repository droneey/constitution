---
level: should
fact-type: value-holds-value
about: {role: whole, concept: outbox-entry}
with: []
tightens: null
---

While the **program**'s **event outbox** has a **direct relay**, every **held event**'s **outbox entry** records why it is held: the cause of its **reaction**'s last **failure** and its count of **attempts**.

## Why

An entry held with no cause cannot be diagnosed, and one with no count of attempts leaves the operator unable to tell a failure that never cleared from one that came late.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
function holdForOperator(tx, entry, reaction, failure)
  await tx.insert(OutboxHoldSchema, { entryId: entry.id, reaction })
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
