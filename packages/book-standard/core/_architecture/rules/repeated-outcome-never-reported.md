---
level: must
fact-type: code-reports-through-port
about: {role: reported, concept: repeated-outcome}
with: []
tightens: null
---

No **repeated outcome** is reported to the **operator** through the **fault reporter**.

## Why

A repeated outcome comes back whenever an acknowledgement is lost after its record, so a report of it is a false alarm each time, and an operator taught to pass over such alarms misses the late outcome that needs them.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/record-charge-notice.use-case
if CheckoutSaga.checkIsSettled(saga, Charge, input.attempt) then
  faultReporter.report(LateOutcome({ checkoutId: saga.id, step: Charge, arrived: input.outcome }))
  return
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/record-charge-notice.use-case
if CheckoutSaga.checkIsRepeatedOutcome(saga, Charge, input.attempt, input.outcome) then
  return

if CheckoutSaga.checkIsLateOutcome(saga, Charge, input.attempt, input.outcome) then
  faultReporter.report(LateOutcome({ checkoutId: saga.id, step: Charge, arrived: input.outcome }))
  return
```
