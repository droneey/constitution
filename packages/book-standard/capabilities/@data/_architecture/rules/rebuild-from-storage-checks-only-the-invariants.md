---
level: must
fact-type: value-built-by-code
about:
  role: builder
  concept: rebuild-from-storage
with: []
tightens: null
---

Every **rebuild from storage** checks the **invariants** of what is stored and no **precondition**.

## Why

A rebuild that checks a precondition refuses data the business once allowed.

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
