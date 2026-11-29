---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: outcome, concept: call-outcome}
with: []
tightens: null
---

Every **outcome of a saga's call** that the **call** answers will come later is recorded in the **saga**'s **aggregate** by a **command** of its **composition module** once it arrives, in a message of its own or in **answer** to a **read** of it. Exempt: a **saga a durable-execution engine runs**.

## Why

An outcome that comes later and that nothing records leaves the saga waiting for a step that has long landed or failed, and one recorded by a unit outside the composition module, or without its kind and its phase, leaves the saga's record to code that knows nothing of its steps — the saga pattern.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/commands/on-provider-notice
function onProviderNotice(request, context)
  let notice = parseProviderNotice(request.body)
  call sagaTable.update(notice.checkoutId, { chargePhase: "landed" }, context)
```

```pseudo title="Prefer"
# composition/checkout/presentation/bindings/commands/record-charge-notice
function onChargeSettled(event: ChargeSettled, recordChargeNotice, context)
  let input = parseRecordChargeNoticeInput(event)
  call recordChargeNotice(input, context)

# composition/checkout/application/use-cases/commands/record-charge-notice.use-case
return function(input, context)
  let saga = call checkoutSagaRepository.find(input.checkoutId, context)
  let recorded = CheckoutSaga.recordChargeOutcome(saga, input.attempt, input.outcome, clock.readTime())

  call checkoutSagaRepository.save(recorded.saga, recorded.events, context)
```
