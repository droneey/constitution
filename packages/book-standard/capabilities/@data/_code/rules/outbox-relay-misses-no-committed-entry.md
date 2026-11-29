---
level: must
fact-type: code-delivers-event
about: {role: event, concept: stored-change-event}
with: []
tightens: null
---

Every **event of a stored change** whose **outbox entry** its **store** commits is handed on by the **event outbox**'s **relay**, none missed that commits after an entry read before it: the **relay** never reads past a position below which a **transaction** still open may yet commit an entry, and it reads the entries in an order the **store** fixes at their commit, such as the **store**'s log of changes, or, by numbers handed out as each **transaction** began, only up to the oldest **transaction** still open, never up to the highest number it has seen.

## Why

A sequence handed out as a transaction begins commits out of order, so a relay that reads past the highest number it has seen skips the entry of a slower transaction that commits below it, and that event never reaches its receivers — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/outbox-relay
function readNext(client, position)
  return client.listOutboxEntries({ after: position, orderBy: "sequence" })  # a slower transaction may still commit below
```

```pseudo title="Prefer"
# orders/infrastructure/database/outbox-relay
function readNext(client, position)
  let horizon = await client.readOldestOpenTransactionSequence()

  return client.listOutboxEntries({ after: position, before: horizon, orderBy: "sequence" })
```
