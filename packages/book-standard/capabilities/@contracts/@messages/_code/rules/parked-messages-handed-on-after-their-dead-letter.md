---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message** parked behind a **dead letter** is handed on in its key's order. It goes only after that **dead letter** is handed on again, and after the **messages** parked before it; where the **command** gives the **dead letter** up, those parked behind it wait for a **command** of their own.

## Why

A parked message handed on before the one it waits behind applies a later change on top of one that never took effect, the state its parking kept out.

## Examples

```pseudo title="Avoid"
function replayDeadLetter(command, context)
  call requireOperator(context)
  let deadLetter = deadLetters.take(command.deadLetterId, context)

  for parked in deadLetters.takeParkedBehind(deadLetter.messageId, context)
    call broker.republish(parked.message, context)

  call broker.republish(deadLetter.message, context)
```

```pseudo title="Prefer"
function replayDeadLetter(command, context)
  call requireOperator(context)
  let deadLetter = deadLetters.take(command.deadLetterId, context)

  call broker.republish(deadLetter.message, context)

  for parked in deadLetters.takeParkedBehind(deadLetter.messageId, context)
    call broker.republish(parked.message, context)
```
