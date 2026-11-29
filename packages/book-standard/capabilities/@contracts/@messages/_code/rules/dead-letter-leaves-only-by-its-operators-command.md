---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: dead-letter}
with: []
tightens: null
---

Every **dead letter** leaves its **dead letters** only by its **operator**'s **command**. The **command** hands it on again once the fault is fixed, or gives it up. Exempt: a **dead letter** of another **program**'s **message** whose data a retention the project sets forbids keeping longer, which leaves as abandoned once that retention ends.

## Why

A dead letter sent back automatically fails again for the same reason, and one dropped by a purge or by the message broker's default retention loses work nobody decided to give up.

## Examples

```pseudo title="Avoid"
every hour
  for deadLetter in deadLetters.listAll()
    call broker.republish(deadLetter.message)
```

```pseudo title="Prefer"
function replayDeadLetter(command, context)
  call requireOperator(context)
  let deadLetter = deadLetters.take(command.deadLetterId, context)

  call broker.republish(deadLetter.message, context)

function giveUpDeadLetter(command, context)
  call requireOperator(context)
  call deadLetters.giveUp(command.deadLetterId, command.reason, context)
```
