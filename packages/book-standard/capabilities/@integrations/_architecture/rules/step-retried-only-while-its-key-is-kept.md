---
level: must
fact-type: code-retries-occurrence
about:
  role: retried
  concept: saga-step
with: []
tightens: null
---

Every **saga's step** or **compensation** whose outcome is **in doubt** is retried only
while its **key retention** lasts.
Every **port** through which a **saga's call** reaches a **remote system** under a **step key**
declares that **key retention**, counted from when the step or **compensation** was first made due.
Once it has passed, neither the **saga**'s schedule
nor its **reactions** make an **attempt** of it due, it is **spent**,
and its **operator**'s **revival** of it is refused.
Where its **remote system** can cancel a **call** in flight by key,
every **compensation** of a step of **unknown outcome** cancels it under the step's **identifiers**.

## Why

A retry, a revival or a late call under a key its remote system no longer keeps is taken
as a new call, so a charge or a booking whose lost answer had landed is made twice or lands
after its compensation — the idempotent receiver.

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
