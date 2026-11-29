---
level: must
fact-type: call-outcome-recorded-by-code
about: {role: outcome, concept: call-outcome}
with: []
tightens: later-outcome-recorded-by-a-composition-command
---

Every **outcome of a call** that its **participant**'s **feature** records for a **deferred call** reaches the **saga** only by that **feature**'s **event**. The **command** that records it yields the **event**, and the **saga**'s **reaction** to that **event** records the outcome in the **saga**'s **aggregate** by a transition. Exempt: a **saga a durable-execution engine runs**, which keeps its **state** and its **compensations** itself.

## Why

An outcome the saga learns otherwise, by a composition command that reads the feature's record or by a call the feature makes into the saga, either ties the feature to the saga or leaves the two records apart whenever one of their writes fails — the saga pattern.

## Examples

```pseudo title="Avoid"
# payments/application/use-cases/commands/record-charge-outcome.use-case
function createRecordChargeOutcome({ chargeRepository, checkoutSaga })
  return function(input, context)
    let charge = await chargeRepository.find(input.chargeId, context)
    let settled = settle(charge, input.outcome)

    await chargeRepository.save(settled.charge, [settled.event], context)
    await checkoutSaga.recordChargeOutcome(input, context)  # the feature calls into the saga
```

```pseudo title="Prefer"
# payments/application/use-cases/commands/record-charge-outcome.use-case
function createRecordChargeOutcome({ chargeRepository })
  return function(input, context)
    let charge = await chargeRepository.find(input.chargeId, context)
    let settled = settle(charge, input.outcome)

    await chargeRepository.save(settled.charge, [settled.event], context)

# composition/checkout/presentation/bindings/commands/on-charge-settled
function onChargeSettled(event: ChargeSettled, recordCheckoutCharge, context)
  call recordCheckoutCharge(parseRecordCheckoutChargeInput(event), context)
```
