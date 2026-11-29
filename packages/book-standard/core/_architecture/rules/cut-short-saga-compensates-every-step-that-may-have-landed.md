---
level: must
fact-type: saga-compensates-step
about: {role: saga, concept: saga}
with: []
tightens: null
---

While a **saga** is **cut short**, it compensates each of its **compensable steps** that **may have landed**.

## Why

A saga that undoes only some of its landed steps when it is cut short leaves a seat held or an amount charged for an order that will never be placed, and one that skips a step of unknown outcome leaves it so whenever its lost answer had landed — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function listStepsToCompensate(saga)
  return COMPENSABLE_STEPS.filter(step -> saga[step].phase is Landed)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function listStepsToCompensate(saga)
  return COMPENSABLE_STEPS.filter(step ->
    saga[step].phase is Landed or saga[step].isOutcomeUnknown)
```
