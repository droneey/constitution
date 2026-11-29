---
level: must
fact-type: code-calls-code
about: {role: caller, concept: delivery-unit}
with: []
tightens: null
---

Every move on its schedule of a **saga** no **durable-execution engine** runs is made by a scheduled **delivery unit** of its **composition module** that calls the **command** recording the move by a transition.

## Why

A move made past the saga's command changes its state through no transition, so no precondition guards it and no event makes its next call due — a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
if outcome is FailedAttempt then
  sleep(computeBackoff(event.attempt))
  call chargeForCheckout(event with { attempt: event.attempt + 1 }, context)
```

```pseudo title="Prefer"
# composition/checkout/presentation/bindings/commands/resume-due-checkouts
schedule("resume-checkouts", { every: RESUME_INTERVAL, overlapping: skip },
  function(tick, context)
    call resumeDueCheckouts(parseResumeDueCheckoutsInput({ now: tick }), context))

# composition/checkout/application/use-cases/commands/resume-due-checkouts.use-case
for saga in call checkoutSagaRepository.listDue(input.now, { limit: BATCH_SIZE }, context)
  let resumed = CheckoutSaga.resume(saga, input.now)
  call checkoutSagaRepository.save(resumed.saga, resumed.events, context)
```
