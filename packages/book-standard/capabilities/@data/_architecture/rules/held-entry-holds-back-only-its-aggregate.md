---
level: must
fact-type: code-delivers-event
about: {role: event, concept: held-event}
with: []
tightens: null
---

While the **program**'s **event outbox** has a **direct relay**, every **held event** holds back from its **reaction** only the later **events** of its **aggregate**, never those of another **aggregate** or another **reaction**.

## Why

A relay that stops at its first held entry stalls every event of the program, for every reaction, until the operator acts, though none of them depends on the one that failed.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
function listNextEntries(client, reaction)
  if await client.containsHeldEntry() then
    return []  # one held entry stalls every reaction

  return client.listOutboxEntries({ pendingFor: reaction, limit: batchSize })
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
function listNextEntries(client, reaction)
  return client.listOutboxEntries({
    pendingFor: reaction,
    skippingAggregatesHeldFor: reaction,
    limit: batchSize
  })
```
