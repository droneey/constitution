---
level: must
fact-type: code-delivers-event
about: {role: event, concept: domain-event}
with: []
tightens: null
---

Every **domain event** of an **unstored change** is handed to the **event port** only by the **use case** that yielded it.

## Why

An event no one unit is charged with handing on reaches no reaction, or reaches each twice when two units both hand it on, and one handed on by the unit that bound the operation is lost by every other binding of it.

## Examples

```pseudo title="Avoid"
# rentals/application/use-cases/commands/take-deposit.use-case
let { deposit, events } = Deposit.take(input.rentalId, input.amount)

call payments.capture(deposit.amount, { key: deposit.paymentKey }, context)
context.collected.add(events)

# rentals/presentation/bindings/commands/take-deposit
let collected = createEventCollector()

call takeDeposit(input, { ...context, collected })
call eventPort.handOn(collected.drain(), context)
```

```pseudo title="Prefer"
# rentals/application/use-cases/commands/take-deposit.use-case
let { deposit, events } = Deposit.take(input.rentalId, input.amount)

call payments.capture(deposit.amount, { key: deposit.paymentKey }, context)
call eventPort.handOn(events, context)

# rentals/presentation/bindings/commands/take-deposit
call takeDeposit(input, context)
```
