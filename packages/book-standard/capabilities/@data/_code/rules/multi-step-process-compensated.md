---
level: must
fact-type: process-compensates-step
about: {role: process, concept: multi-step-process}
with: []
tightens: null
---

Every **multi-step process** is unwound once one of its steps is refused or abandoned: for each earlier step that may have taken effect and that the business does not yet count as done, it runs a compensating step that undoes what that step wrote.

## Why

No transaction spans programs, so a process that fails midway is either undone step by step or left half done, while a step undone on a failure a retry may still clear, or after the business counts it as done, takes back what should have stood — the compensating transaction pattern.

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
