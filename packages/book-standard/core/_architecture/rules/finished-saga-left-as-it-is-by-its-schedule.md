---
level: must
fact-type: function-changes-runtime-entity
about: {role: function, concept: command}
with: []
tightens: null
---

While a **saga** is finished, its schedule's **command** leaves it as it is: it yields no **event** and raises no **failure**.

## Why

The schedule finds its sagas through a read that may lag, so its command meets sagas that finished since, and a failure raised for each is a false alarm on every run that teaches the operator to pass over the schedule's real ones.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function resume(saga, now)
  if CheckoutSaga.checkIsFinished(saga) then
    throw new CheckoutAlreadyFinishedError({ checkoutId: saga.id })

  return makeNextAttemptDue(saga, now)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function resume(saga, now)
  if CheckoutSaga.checkIsFinished(saga) then
    return { saga, events: [] }

  return makeNextAttemptDue(saga, now)
```
