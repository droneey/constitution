---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

While a **saga** is **deadline-stopped**, it makes no **planned** step due, though it still makes due another **attempt** at a step already **pending** and a step its **operator** revives, beside the **compensations** it makes due once **cut short**.

## Why

A saga that goes on past its deadline makes the business wait for an outcome it no longer wants, while a step already pending still runs to an outcome and a spent one still awaits its operator, so a call that may have landed is never cut off unrecorded — a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordStockReserved(saga, now)
  let reserved = landStep(saga, ReserveStock)
  return makeDue(reserved, Charge, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordStockReserved(saga, now)
  let reserved = landStep(saga, ReserveStock)

  if CheckoutSaga.checkIsDeadlineStopped(reserved, now) then
    return rewindIfCutShort(reserved, now)

  return makeDue(reserved, Charge, now)
```
