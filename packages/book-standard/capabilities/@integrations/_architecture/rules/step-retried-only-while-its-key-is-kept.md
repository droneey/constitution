---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: saga-step}
with: []
tightens: null
---

Every **retry** limit of a **saga's step** or **compensation** whose outcome is **in doubt** ends with its **key retention**. Once that retention, as its **port** declares it, has passed since the step or **compensation** was first made due, neither the **saga**'s schedule nor its **reactions** make an **attempt** of it due, and it is **spent**.

## Why

A retry under a key its remote system no longer keeps is taken as a new call, so a charge or a booking whose lost answer had landed is made a second time — the idempotent receiver.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function failChargeAttempt(saga, now, limits)
  if saga.charge.attempts >= limits.maxAttempts then
    return spendCharge(saga)

  return makeChargeDue(saga, now + computeBackoff(saga.charge.attempts))  # may fall past the key's retention
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function failChargeAttempt(saga, now, limits)
  let nextAt = now + computeBackoff(saga.charge.attempts)

  if saga.charge.attempts >= limits.maxAttempts then
    return spendCharge(saga)

  if nextAt - saga.charge.firstDueAt >= limits.chargeKeyRetention then
    return spendCharge(saga)

  return makeChargeDue(saga, nextAt)
```
