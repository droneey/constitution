---
level: should
fact-type: code-makes-call
about: {role: code, concept: act-step}
with: []
tightens: null
---

Every **case**'s **act step** makes one **call**.

## Why

An act step of two calls hides which one the assert step is about.

## Examples

```pseudo title="Avoid"
test "should cancel a paid order"
  # Arrange
  let order = createOrder({ status: Placed })
  # Act
  let paid = payOrder(order)
  let cancelled = cancelOrder(paid)

  # Assert
  assert cancelled.status is Cancelled
```

```pseudo title="Prefer"
test "should cancel a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let cancelled = cancelOrder(order)

  # Assert
  assert cancelled.status is Cancelled
```
