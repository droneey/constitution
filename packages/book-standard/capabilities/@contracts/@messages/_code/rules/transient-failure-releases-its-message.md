---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every **message** whose handling failed transiently is released for a later delivery by its **message consumer**'s **handler of last resort**. A **message** that names what has not arrived yet failed transiently.

## Why

Across ordering keys a message often arrives before the one that creates what it names, so a dead letter for it loses work that a later delivery would have done.

## Examples

```pseudo title="Avoid"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if error is OrderNotYetKnownError then
    return message.deadLetter(error)
  ...
```

```pseudo title="Prefer"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if error is OrderNotYetKnownError or checkIsTransient(error) then
    return message.release(after: computeJitteredBackoff(message.deliveryCount))
  ...
```
