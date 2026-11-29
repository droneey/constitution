---
level: must
fact-type: code-delivers-event
about: {role: event, concept: domain-event}
with: []
tightens: null
---

Every **domain event** of an **unstored change** is handed on only once the **use case** that yielded it has made its change.

## Why

An event handed on while its use case is still at work announces a change that use case may yet fail to make — the domain event pattern.

## Examples

```pseudo title="Avoid"
# rentals/application/use-cases/commands/take-deposit.use-case
let { deposit, events } = Deposit.take(input.rentalId, input.amount)

call eventPort.handOn(events, context)
call payments.capture(deposit.amount, { key: deposit.paymentKey }, context)
```

```pseudo title="Prefer"
# rentals/application/use-cases/commands/take-deposit.use-case
let { deposit, events } = Deposit.take(input.rentalId, input.amount)

call payments.capture(deposit.amount, { key: deposit.paymentKey }, context)
call eventPort.handOn(events, context)
```
