---
level: should
fact-type: case-makes-assertion
about:
  role: assertion
  concept: assertion
with: []
tightens: null
---

Every **assertion** of a **case** is about the part of the outcome the **case**'s **intent** is about.

## Why

An assertion on a part of the outcome another case is about fails on every change to that part, though the behaviour this case proves still holds.

## Examples

```pseudo title="Avoid"
test "should apply the coupon"
  # Arrange
  let cart = createCart({ total: 100 })
  # Act
  let discounted = applyCoupon(cart, "TEN")

  # Assert
  assert discounted.total is 90
  assert discounted.loyaltyPoints is 9
```

```pseudo title="Prefer"
test "should apply the coupon"
  # Arrange
  let cart = createCart({ total: 100 })
  # Act
  let discounted = applyCoupon(cart, "TEN")

  # Assert
  assert discounted.total is 90
```
