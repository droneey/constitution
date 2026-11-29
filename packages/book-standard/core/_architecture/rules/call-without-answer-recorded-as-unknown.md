---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: outcome, concept: call-outcome}
with: []
tightens: null
---

Every **outcome of a saga's call** that had no **answer** is recorded as unknown. Exempt: a **defect**; a late or **repeated outcome**; an **outcome of a call** whose **answer** says its **outside system** gives the outcome later; a **saga a durable-execution engine runs**.

## Why

An outcome not marked unknown where the call had no answer leaves the saga taking a step that may have landed for one that never did — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  call charge({ paymentKey: event.paymentKey, amount: event.total }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  let saga = call checkoutSagaRepository.find(event.checkoutId, context)
  let outcome = call attempt(charge, { paymentKey: event.paymentKey, amount: event.total }, context)
  let recorded = CheckoutSaga.recordChargeOutcome(saga, event.attempt, outcome, clock.readTime())

  call checkoutSagaRepository.save(recorded.saga, recorded.events, context)

function attempt(command, input, context)
  try
    call command(input, context)
    return Outcome.Landed
  catch error as CardDeclinedError
    return Outcome.Refused({ code: error.code })
  catch error as TransientError
    return Outcome.FailedAttempt({ isAnswerMissing: error is TimeoutError })
```
