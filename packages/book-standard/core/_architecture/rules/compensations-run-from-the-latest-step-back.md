---
level: must
fact-type: saga-makes-call-due
about: {role: saga, concept: saga}
with: []
tightens: null
---

Every **saga** makes its **compensations** due in the reverse order of the steps they undo, the latest step's first.

## Why

Compensations run out of order undo a step while a later one that relies on it still stands, as a seat freed for another buyer while the charge for it stands — the compensating transaction pattern.

## Examples

```pseudo title="Avoid"
# composition/booking/domain/trip-saga/transitions/trip-saga.transitions
const COMPENSATIONS = [CancelFlight, CancelHotel, CancelCar]
```

```pseudo title="Prefer"
# composition/booking/domain/trip-saga/transitions/trip-saga.transitions
const STEPS = [BookFlight, BookHotel, BookCar]
const COMPENSATIONS = [CancelCar, CancelHotel, CancelFlight]
```
