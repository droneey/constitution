---
level: must
fact-type: process-compensates-step
about:
  role: process
  concept: multi-step-process
with: []
tightens: null
---

Every **multi-step process** runs as a saga, its **state** kept in a **store**,
never in memory alone.
It is unwound once one of its steps is refused or abandoned.
For each earlier step that may have taken effect and that the business does not yet count as done,
it runs a compensating step that undoes what that step wrote.
Exempt: from keeping its **state** in a **store**,
a **multi-step process** that a durable record outside it runs again from its first step
until it ends, such as a message redelivered until it is settled or a schedule that runs it again,
while every step of it is idempotent.

## Why

No transaction spans programs,
so a process that fails midway is either undone step by step from a record that outlived its program
or left half done — the compensating transaction pattern.

## Examples

```pseudo title="Avoid"
# checkout/presentation/bindings/commands/check-out
function onCheckOut(message, checkOut, context)
  call checkOut(parseCheckOutInput(message), context)

# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ inventory, payments })
  return function(input, context)
    let reservation = await inventory.reserve(input.lines, { key: input.reservationKey }, context)

    await payments.charge(input.totalCents, { key: input.paymentKey }, context)  # a refusal leaves the stock reserved
```

```pseudo title="Prefer"
# checkout/presentation/bindings/commands/check-out
function onCheckOut(message, checkOut, context)
  call checkOut(parseCheckOutInput(message), context)

# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ inventory, payments })
  return function(input, context)
    let reservation = await inventory.reserve(input.lines, { key: input.reservationKey }, context)

    try
      await payments.charge(input.totalCents, { key: input.paymentKey }, context)
    catch PaymentRefusedError as refusal
      await inventory.release(reservation.id, context)
      throw refusal
```
