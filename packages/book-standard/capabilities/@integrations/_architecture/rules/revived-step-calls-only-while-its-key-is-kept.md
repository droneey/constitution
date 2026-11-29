---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: revive}
with: []
tightens: null
---

Every **operator**'s **revival** of a step or **compensation** whose outcome is **in doubt** is refused once its **key retention** has passed. That retention is the one its **port** declares, counted from when the step or **compensation** was first made due.

## Why

A revival makes the call due again under the same key, so past that retention it charges or books a second time whenever the lost answer had landed, and the operator can only give the step up, against the remote system's own records.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function reviveCharge(saga, now, limits)
  return makeChargeDue(saga, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function reviveCharge(saga, now, limits)
  if now - saga.charge.firstDueAt >= limits.chargeKeyRetention then
    throw new ChargeKeyExpiredError(saga.id)

  return makeChargeDue(saga, now)
```
