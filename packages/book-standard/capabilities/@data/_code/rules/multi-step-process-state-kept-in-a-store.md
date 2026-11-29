---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: state}
with: []
tightens: null
---

Every **multi-step process**'s **state** is kept in a **store**, never in memory alone. Exempt: the **state** of a **multi-step process** that a durable record outside it runs again from its first step until it ends, such as a message redelivered until it is settled or a schedule that runs it again, while every step of it is idempotent.

## Why

A process whose state lives only in memory is lost with the program that held it, with no record of which steps took effect or how to undo them — the compensating transaction pattern.

## Examples

```pseudo title="Avoid"
# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ inventory, payments })
  return function(input, context)
    let checkout = startCheckout(input)  # a stop loses which steps took effect

    let reservation = await inventory.reserve(checkout.lines, { key: checkout.reservationKey }, context)
    checkout = markReserved(checkout, reservation.id)

    await payments.charge(checkout.totalCents, { key: checkout.paymentKey }, context)
```

```pseudo title="Prefer"
# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ checkoutRepository, inventory, payments })
  return function(input, context)
    let started = startCheckout(input)
    await checkoutRepository.save(started.checkout, [started.event], context)

    let reservation = await inventory.reserve(started.checkout.lines, { key: started.checkout.reservationKey }, context)
    let reserved = markReserved(started.checkout, reservation.id)
    await checkoutRepository.save(reserved.checkout, [reserved.event], context)

    await payments.charge(reserved.checkout.totalCents, { key: reserved.checkout.paymentKey }, context)
```
