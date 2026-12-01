---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: message-consumer
with: []
tightens: null
---

Every **message consumer** acts once on each **message** **identifier** it receives, as an idempotent receiver, whatever another **message consumer** did with it. Each **message**'s publisher mints that **identifier** once per **occurrence** and keeps it across every **retry**; no **message broker** or publishing step mints it anew on a send. Where its **effect** is a change to owned data that a repeat would make again, it records the **identifier** in that change's **transaction**, unique per **message consumer** and **identifier** and held by the **store**. All **messages** that change one object carry that object's **identifier** as their **ordering key**, and each publisher sends one key's **messages** in order, a retried send included. A **publish** is done only once the **message broker** confirms it holds the **message** durably, one unconfirmed within its **timeout** failing. A **message** that says what an object became carries that object's version, and its **message consumer** applies it only over an older one. No **message consumer** relies on an order across **ordering keys**.

## Why

A broker delivers at least once and keeps order only within a key, so a consumer that acts on each copy, records its key apart from its effect or applies an older state last repeats a payment or undoes a newer change — the idempotent receiver.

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
