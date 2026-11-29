---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: saga-step}
with: []
tightens: null
---

Every **saga** resolves each **saga's step** it makes whose outcome is unknown only by retrying it, never by asking the **participant** apart.

## Why

A step of unknown outcome left unresolved may have landed or not, and a separate question to the participant adds a second path that can disagree with the retry — the idempotent receiver.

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
