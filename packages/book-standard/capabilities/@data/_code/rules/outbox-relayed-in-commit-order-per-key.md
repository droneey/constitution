---
level: must
fact-type: runtime-entity-has-quality
about: {role: entity, concept: outbox-relay}
with: [messages]
tightens: null
---

Every **relay** that publishes an **event outbox** to a **message broker** publishes each **ordering key**'s entries in their order of commit.

## Why

An outbox commits one key's entries in the order of their changes, and a relay that publishes them in another order hands its message consumers a later change before an earlier one.

## Examples

```pseudo title="Avoid"
function relayBatch(batch, context)
  for entry in batch in parallel
    call publishConfirmed(entry.message, context)
```

```pseudo title="Prefer"
function relayBatch(batch, context)
  for entries in batch.groupBy(entry => entry.orderingKey) in parallel
    for entry in entries.sortBy(entry => entry.commitSequence)
      call publishConfirmed(entry.message, context)
```
