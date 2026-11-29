---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every **message** refused by a **rule of the business** is acknowledged as handled by its **message consumer**'s **handler of last resort**. Exempt: a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

## Why

A refusal dead-lettered pages someone for an outcome of the business, and one released is refused again on every delivery.

## Examples

```pseudo title="Avoid"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if checkIsBusinessRefusal(error) then
    return message.deadLetter(error)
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
