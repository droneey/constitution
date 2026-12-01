---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: dead-letter
with: []
tightens: null
---

Every **dead letter** leaves its **dead letters** only by its **operator**'s **command**. That **command** hands it on again once the fault is fixed, or gives it up. It keeps its **message** whole, body, headers and count of **attempts**, with the code and the cause of its last **failure**. An **operator**'s **command** reaches an **event** held in a queue only the **program** reads through a port over that queue's **dead letters**. Where their order matters to its **message consumer**, each later **message** of its **ordering key**, and of no other key, is held by a **park** behind it. Parked **messages** are handed on in their key's order, only after their **dead letter** is handed on again; where the **command** gives it up, they wait for a **command** of their own. A **dead letter** of another **program**'s **message** that leaves once its data's retention ends is reported to its **operator** as abandoned. Exempt: from the first sentence, a **dead letter** of another **program**'s **message** whose data a retention the project sets forbids keeping longer, which leaves once that retention ends; from the fifth sentence, a **message** that hands the **program**'s own **event** to what reacts to it within the **program**.

## Why

A dead letter sent back automatically fails again, one purged loses work nobody gave up, one without its cause or body cannot be diagnosed or replayed, and a later change of its key applied before it, or a whole partition stalled behind it, leaves state no sequence of changes produces — the dead letter channel.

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
