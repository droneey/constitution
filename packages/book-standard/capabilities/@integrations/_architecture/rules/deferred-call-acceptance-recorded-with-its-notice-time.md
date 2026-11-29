---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: recorder, concept: reaction}
with: []
tightens: null
---

Every **deferred call**'s acceptance is recorded, with the **time** its **outcome notice** is due, by the **reaction** that made the **call**. It records both by a transition of the **saga**'s **aggregate**, the due **time** being the **time** its **port** declares, counted from when the **call** was made. Exempt: the acceptance of a **deferred call** of a **saga a durable-execution engine runs**.

## Why

An overdue notice is found by the time the saga's aggregate holds for it, so an acceptance recorded without that time, or a time each pass of the schedule works out for itself, leaves the overdue call unrecorded, or recorded at another time on each pass — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-order.use-case
    let answer = await chargeOrder(saga.chargeRequest, context)

    if answer is Accepted then
      let accepted = acceptCharge(saga)  # no time the notice is due by
      await checkoutSagaRepository.save(accepted.saga, [accepted.event], context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-order.use-case
    let calledAt = clock.readTime()
    let answer = await chargeOrder(saga.chargeRequest, context)

    if answer is Accepted then
      let accepted = acceptCharge(saga, calledAt + chargeNoticeTime)
      await checkoutSagaRepository.save(accepted.saga, [accepted.event], context)
```
