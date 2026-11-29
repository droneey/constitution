---
level: must
fact-type: function-changes-runtime-entity
about: {role: function, concept: compensation}
with: []
tightens: null
---

When a **compensation** runs for a step that never landed, it changes nothing and raises no **failure**.

## Why

A saga compensates a step of unknown outcome whether or not its lost answer had landed, so a compensation that fails where there is nothing to undo holds the rewind for an operator over a step that never happened.

## Examples

```pseudo title="Avoid"
# inventory/domain/stock/transitions/stock.transitions
function release(stock, { reservationId })
  let reservation = stock.reservations[reservationId]

  if reservation is <absent> then
    throw new ReservationNotFoundError({ reservationId })
  ...
```

```pseudo title="Prefer"
# inventory/domain/stock/transitions/stock.transitions
function release(stock, { reservationId })
  let reservation = stock.reservations[reservationId]

  if reservation is <absent> then
    return stock
  ...
```
