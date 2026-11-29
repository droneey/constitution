---
level: must
fact-type: code-calls-code
about: {role: callee, concept: saga-participant}
with: []
tightens: null
---

Every **saga** calls a **saga participant** only from **reactions** to its own **events**, never from the **command** that starts it, its schedule or its **operator**. Exempt: a **saga a durable-execution engine runs**.

## Why

A saga driven by one long call stops with the program that ran it and is resumed by nothing, while one moved by reactions to its own events picks up from its saved state at the next of them — a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/start-checkout.use-case
call reserveStock({ reservationId: input.reservationId, lines: input.lines }, context)
call charge({ paymentKey: input.paymentKey, amount: input.total }, context)
call sendReceipt({ receiptId: input.receiptId, orderId: input.orderId }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/start-checkout.use-case
let { saga, events } = CheckoutSaga.start(input)
call checkoutSagaRepository.save(saga, events, context)

# composition/checkout/application/use-cases/commands/reserve-stock-for-checkout.use-case
function createReserveStockForCheckout({ reserveStock, checkoutSagaRepository, clock })
  return function(event: StockReservationDue, context)
    let saga = call checkoutSagaRepository.find(event.checkoutId, context)
    let outcome = call attempt(reserveStock,
      { reservationId: event.reservationId, lines: event.lines }, context)
    let recorded = CheckoutSaga.recordStockOutcome(saga, event.attempt, outcome, clock.readTime())

    call checkoutSagaRepository.save(recorded.saga, recorded.events, context)
```
