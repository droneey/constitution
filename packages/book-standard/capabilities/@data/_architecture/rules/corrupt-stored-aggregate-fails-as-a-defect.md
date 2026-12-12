---
level: must
fact-type: function-fails-with-failure
about:
  role: function
  concept: rebuild-from-storage
with: []
tightens: null
---

Every **rebuild from storage** of an **aggregate**
that breaks an **invariant** fails with a **defect** of corrupt data, never with a refused move.

## Why

Corrupt data passed off as a refusal is shown to a user who can do nothing about it.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
function restore(stored)
  if stored.totalCents < minimumOrderCents then
    throw new OrderBelowMinimumError(stored.id)  # a precondition of place

  return stored
```

```pseudo title="Prefer"
# orders/domain/order/entities/order.aggregate
function restore(stored)
  if stored.lines is empty then
    throw new CorruptDataError("Order", stored.id)

  return stored
```
