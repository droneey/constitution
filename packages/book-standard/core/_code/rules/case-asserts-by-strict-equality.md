---
level: should
fact-type: assertion-compares-by
about: {role: assertion, concept: assertion}
with: []
tightens: null
---

Every **assertion** of a **case** compares by strict equality, never by a loose one. Exempt: an **assertion** that compares no two **values**, such as the **invariant** a **property case** states or a **parse**'s rejection of its input.

## Why

A loose equality lets the part it compares change unseen, so the case passes on a value it was meant to refuse.

## Examples

```pseudo title="Avoid"
test "should apply the coupon"
  # Arrange
  let cart = createCart({ total: 100 })
  # Act
  let discounted = applyCoupon(cart, "TEN")

  # Assert
  assert discounted.total looselyEquals "90"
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
