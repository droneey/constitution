---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

While a **saga** is **cut short**, it makes only its **compensations** due, never a step.

## Why

A saga that makes a step due once cut short runs forward what it is undoing, as a seat held again for an order whose charge was declined — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeRefused(saga, now)
  let refused = refuse(saga, Charge)
  return makeDue(makeDue(refused, ReleaseStock, now), SendReceipt, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeRefused(saga, now)
  let refused = refuse(saga, Charge)
  return makeDue(refused, ReleaseStock, now)
```
