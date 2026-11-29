---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every transition of a **saga**'s **aggregate** after which a **call** is to run, such as its start, the record of an outcome, those its schedule makes, its stop among them, and its **operator**'s **revival** and **give-up**, makes that **call** due by the **event** it yields. Exempt: a **saga a durable-execution engine runs**.

## Why

A saga that waits for a participant's event to go on stalls on a repeat or on a call that changed nothing, which yield none, while the event of its own record is kept with that record and makes no call due before it — a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/presentation/bindings/commands/charge-for-checkout
subscribe(StockReserved, function(event, context)
  call chargeForCheckout(parseChargeForCheckoutInput(event), context))
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordStockReserved(saga, now)
  let reserved = landStep(saga, ReserveStock)

  return {
    saga: makeDue(reserved, Charge, now),
    event: ChargeDue({ checkoutId: saga.id, attempt: 1 }),
  }
```
