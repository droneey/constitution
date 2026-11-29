---
level: must
fact-type: saga-compensates-step
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every **saga** compensates only its **compensable steps** that **may have landed**. It never compensates its **pivot**, one **given up** with its outcome unknown included, a **retryable step**, a refused step or a step still **planned**.

## Why

A saga that undoes its pivot or a step after it undoes what the business already counts as done, a pivot whose answer was lost among them, and one that undoes a step refused or never called undoes what another call did — the saga pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function listStepsToCompensate(saga)
  return ALL_STEPS.filter(step -> saga[step].phase is not Planned)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function listStepsToCompensate(saga)
  return COMPENSABLE_STEPS.filter(step ->
    saga[step].phase is Landed or saga[step].isOutcomeUnknown)
```
