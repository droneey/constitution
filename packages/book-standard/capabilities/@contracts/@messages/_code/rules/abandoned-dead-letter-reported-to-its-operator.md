---
level: must
fact-type: participant-tells-participant
about: {role: told, concept: operator}
with: []
tightens: null
---

Every **dead letter** of another **program**'s **message** that leaves once its data's retention ends is reported to its **operator** as abandoned.

## Why

A dead letter that leaves unreported is work abandoned with nobody aware, so its operator learns of it only from the effect that never came.

## Examples

```pseudo title="Avoid"
every day
  call deadLetters.deleteOlderThan(partnerDataRetention)
```

```pseudo title="Prefer"
every day
  for deadLetter in deadLetters.listOlderThan(partnerDataRetention)
    call deadLetters.abandon(deadLetter.id)
    call operatorAlerts.send(abandonedDeadLetter({
      messageId: deadLetter.messageId,
      type: deadLetter.type,
      failure: deadLetter.failure.code,
    }))
```
