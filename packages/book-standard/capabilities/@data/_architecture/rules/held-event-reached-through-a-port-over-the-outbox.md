---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: command}
with: []
tightens: null
---

While the **program**'s **event outbox** has a **direct relay**, every **operator**'s **command** reaches a **held event**'s **outbox entry** only through a **port** over the **event outbox**, where it hands the **event** on again or gives it up. No edit of the **store** releases a **held event**'s **outbox entry**.

## Why

A held event released by an edit of the store bypasses the command that also gives up its saga step, so the step and its event part ways, and a slip in the edit hands on or drops the wrong entry.

## Examples

```pseudo title="Avoid"
# entrypoints/release-held-event/main
let client = new StoreClient(config.databaseUrl)

await client.delete(OutboxHoldSchema, { entryId: args.entryId })  # an edit of the store
```

```pseudo title="Prefer"
# orders/application/contracts/held-event.port
type HeldEventPort = {
  handOnAgain: function(OutboxEntryId, CallContext),
  giveUp: function(OutboxEntryId, CallContext)
}

# orders/application/use-cases/commands/hand-on-held-event.use-case
function createHandOnHeldEvent({ heldEvents })
  return function(input, context)
    await heldEvents.handOnAgain(input.entryId, context)
```
