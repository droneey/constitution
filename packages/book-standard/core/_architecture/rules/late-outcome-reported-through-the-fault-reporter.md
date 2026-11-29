---
level: must
fact-type: code-reports-through-port
about: {role: reported, concept: late-outcome}
with: []
tightens: null
---

Every **late outcome**, such as a **landing** of a **pivot** its **operator** gave up, is reported to the **operator** through the **fault reporter**.

## Why

A late landing passed over in silence leaves standing what the saga's decision never foresaw, as a charge that went through or a seat booked after its step was given up, which only an operator can set right.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/record-charge-notice.use-case
if CheckoutSaga.checkIsLateOutcome(saga, Charge, input.attempt, input.outcome) then
  return
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/record-charge-notice.use-case
if CheckoutSaga.checkIsLateOutcome(saga, Charge, input.attempt, input.outcome) then
  faultReporter.report(LateOutcome({
    checkoutId: saga.id,
    step: Charge,
    recorded: saga.charge.phase,
    arrived: input.outcome,
  }))
  return
```
