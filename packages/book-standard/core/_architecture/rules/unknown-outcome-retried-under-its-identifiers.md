---
level: must
fact-type: call-carries-value
about: {role: value, concept: identifier}
with: []
tightens: null
---

Every **retry** of a step of **unknown outcome** carries the **identifiers** its **saga** derived for that step, never a new one.

## Why

A retry under a new identifier charges or books a second time when the first attempt landed, while one under the same identifiers meets the participant as a repeat, which changes nothing once the first call took effect — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  if event.isOutcomeUnknown then
    let found = call findCharge({ paymentKey: event.paymentKey }, context)
    if found is not <absent> then
      return call recordChargeLanded(event, context)

  call charge({ paymentKey: createIdempotencyKey(), amount: event.total }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  let outcome = call attempt(charge, { paymentKey: event.paymentKey, amount: event.total }, context)
  call recordChargeOutcome(event, outcome, context)
```
