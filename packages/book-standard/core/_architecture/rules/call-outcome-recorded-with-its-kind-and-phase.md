---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: outcome, concept: call-outcome}
with: []
tightens: null
---

Every **outcome of a saga's call** is recorded as its **kind of outcome**, with the **phase** it moves its step or **compensation** into, **spent** where it spends it, and the **time** of the next **attempt** after a **failed attempt** that spends nothing. Exempt: a **defect**; a late or **repeated outcome**; a **saga a durable-execution engine runs**.

## Why

An outcome recorded without its kind and its phase leaves the saga's record to code that knows nothing of its steps — the saga pattern.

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
