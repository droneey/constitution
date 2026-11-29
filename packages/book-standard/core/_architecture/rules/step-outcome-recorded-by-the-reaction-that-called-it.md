---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: outcome, concept: call-outcome}
with: []
tightens: null
---

Every **outcome of a saga's call** is recorded in the **saga**'s **aggregate**, in the **composition module**'s own **values**, for that **call**, by the **reaction** that made it, never raised and never recorded by a **participant**'s **event**. Exempt: a **defect**; a late or **repeated outcome**; an **outcome of a call** whose **answer** says its **outside system** gives the outcome later; a **saga a durable-execution engine runs**.

## Why

An outcome the reaction raises or only logs leaves the saga waiting for a step that will never be recorded, and one a participant's event records is never recorded when the call yields none — the saga pattern.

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
