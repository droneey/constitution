---
level: must
fact-type: code-reports-through-port
about: {role: reporter, concept: unit}
with: []
tightens: null
---

Every **spent** **saga's step**, **compensation** or **reaction** is reported by the **unit** that finds it **spent**. For a **saga's step** or **compensation**, that **unit** is the **reaction** whose record spends it; for a **reaction**, the **edge worker** that holds its **event** or, for an **unstored change**, the **use case** that hands its **event** on.

## Why

A held step no one is told of waits for ever, since only an operator can decide what retries could not.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
let recorded = CheckoutSaga.recordChargeOutcome(saga, event.attempt, outcome, clock.readTime())
call checkoutSagaRepository.save(recorded.saga, recorded.events, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
let recorded = CheckoutSaga.recordChargeOutcome(saga, event.attempt, outcome, clock.readTime())
call checkoutSagaRepository.save(recorded.saga, recorded.events, context)

if CheckoutSaga.checkIsSpent(recorded.saga, Charge) then
  faultReporter.report(StepSpent({ checkoutId: saga.id, step: Charge, lastOutcome: outcome }))
```
