---
level: must
fact-type: code-performs-effect
about: {role: code, concept: message-consumer}
with: []
tightens: null
---

Every **message consumer** acts once on each **message** **identifier** it receives, whatever another **message consumer** has done with that **message**.

## Why

A message broker delivers at least once (after a lost acknowledgement, an expired lease, a producer's retry), so an effect run for each copy repeats a payment or a message, and a record shared between message consumers lets the first that acts silence the others — the idempotent receiver.

## Examples

```pseudo title="Avoid"
function onOrderPaid(message, context)
  transaction(context)
    if not processedMessages.insertUnique(message.id) then
      return

    call loyalty.addPoints(message.customerId, computePoints(message.amount))
```

```pseudo title="Prefer"
function onOrderPaid(message, context)
  transaction(context)
    if not processedMessages.insertUnique("loyalty-points", message.id) then
      return

    call loyalty.addPoints(message.customerId, computePoints(message.amount))
```
