---
level: must
fact-type: code-reports-through-port
about: {role: reported, concept: saga-step}
with: []
tightens: null
---

When a **saga's step**, a **compensation** or a **reaction** is **spent**, it is reported to the **operator** through the **fault reporter**.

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
