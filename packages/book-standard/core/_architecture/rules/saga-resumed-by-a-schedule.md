---
level: must
fact-type: occurrence-causes-occurrence
about: {role: consequence, concept: saga}
with: []
tightens: null
---

While a **saga** is unfinished, it is moved on a schedule when its next **attempt**'s **time** comes, and when its **deadline** passes only while its **pivot** has not landed and it is not **cut short**. Exempt: a **saga a durable-execution engine runs**.

## Why

A saga whose step waits for another attempt, or whose pivot never lands, stays half done unless something wakes it on a schedule, while a saga finished or already rewinding has nothing left for its schedule to move — a process manager.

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
