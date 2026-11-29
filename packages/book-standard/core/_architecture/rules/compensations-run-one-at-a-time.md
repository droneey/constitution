---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every **saga** runs its **compensations** one at a time: it makes each due only once the one made due before it has landed or is **given up**.

## Why

Compensations run together undo an earlier step while the compensation of a later one may still fail, leaving that later step standing on what was undone — the compensating transaction pattern.

## Examples

```pseudo title="Avoid"
# composition/booking/domain/trip-saga/transitions/trip-saga.transitions
function rewind(saga, now)
  return COMPENSATIONS
    .filter(compensation -> TripSaga.checkIsOwed(saga, compensation))
    .reduce((rewound, compensation) -> makeDue(rewound, compensation, now), saga)
```

```pseudo title="Prefer"
# composition/booking/domain/trip-saga/transitions/trip-saga.transitions
function rewind(saga, now)
  let next = COMPENSATIONS.find(compensation -> TripSaga.checkIsOwed(saga, compensation))

  if next is <absent> then
    return markRewound(saga)

  return makeDue(saga, next, now)
```
