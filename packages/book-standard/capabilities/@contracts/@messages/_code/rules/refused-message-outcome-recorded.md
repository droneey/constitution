---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every **message** a **rule of the business** refuses has its refusal recorded or published by its **message consumer**'s **handler of last resort**. Exempt: a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

## Why

A refusal acknowledged with no trace of it leaves its publisher waiting for an effect that never comes, and nobody able to learn why.

## Examples

```pseudo title="Avoid"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if checkIsBusinessRefusal(error) then
    return message.ack()
  ...
```

```pseudo title="Prefer"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if checkIsBusinessRefusal(error) then
    call outcomes.publish(messageRefused(message.id, error.code), context)
    return message.ack()
  ...
```
