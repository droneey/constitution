---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: case}
with: []
tightens: null
---

Every **case** proves one **intent**.

## Why

A case of several intents fails without saying which behaviour broke.

## Examples

```pseudo title="Avoid"
test "should apply the coupon and award points"
  # Arrange
  let cart = createCart({ total: 100 })
  # Act
  let discounted = applyCoupon(cart, "TEN")

  # Assert
  assert discounted is createCart({ total: 90, loyaltyPoints: 9 })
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
