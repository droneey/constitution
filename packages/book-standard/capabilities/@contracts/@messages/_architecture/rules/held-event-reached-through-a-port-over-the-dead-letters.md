---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: command}
with: []
tightens: null
---

Every **operator**'s **command** reaches an **event** held in a queue only the **program** reads through a **port** over that queue's **dead letters**.

## Why

A held event released by hand in the message broker's console bypasses the command that also gives up its saga step, so the step and its event part ways, and the next dead letter's operator repeats the slip.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/give-up-held-event
function giveUpHeldEvent(request, brokerAdmin, context)
  call brokerAdmin.purgeMessage("orders.dead-letters", request.params.eventId)
```

```pseudo title="Prefer"
# orders/application/contracts/held-events.port
type HeldEventsPort = {
  release: function(eventId: EventId, context: CallContext)
  giveUp: function(eventId: EventId, context: CallContext)
}

# orders/application/use-cases/commands/give-up-held-event.use-case
function createGiveUpHeldEvent({ heldEvents, sagaSteps })
  return function(input, context)
    call heldEvents.giveUp(input.eventId, context)
    call sagaSteps.giveUp(input.stepId, context)
```
