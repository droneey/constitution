---
level: must
fact-type: code-performs-effect
about: {role: code, concept: message-consumer}
with: [data]
tightens: null
---

Every **message consumer** whose **effect** is a change to owned data records the **message**'s **identifier** in the **transaction** of that change. The record is unique per **message consumer** and **identifier**, held by the **store**, by a constraint where the **store** can express one, otherwise by a reservation, so a redelivery finds it and a concurrent copy fails on it. Exempt: a **message consumer** whose **effect**, repeated, changes nothing, by an **identifier** derived from the **message** that the **store** holds unique.

## Why

An identifier recorded apart from its effect leaves a window where a crash repeats the effect — the idempotent receiver.

## Examples

```pseudo title="Avoid"
function onOrderPaid(message, context)
  if inbox.contains("loyalty-points", message.id) then
    return

  call loyalty.addPoints(message.customerId, computePoints(message.amount), context)
  call inbox.record("loyalty-points", message.id, context)
```

```pseudo title="Prefer"
function onOrderPaid(message, context)
  transaction(context)
    if not inbox.insertUnique("loyalty-points", message.id) then
      return

    call loyalty.addPoints(message.customerId, computePoints(message.amount))
```
