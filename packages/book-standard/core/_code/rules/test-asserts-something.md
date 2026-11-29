---
level: must
fact-type: case-makes-assertion
about: {role: case, concept: case}
with: []
tightens: null
---

Every **spec**, every **case** and every **doctest** asserts something.

## Why

A test without an assertion passes whatever the code does, and counts as coverage it never gives.

## Examples

```pseudo title="Avoid"
test "should cancel the order"
  # Arrange
  let order = createOrder()
  # Act
  let cancelled = cancel(order)

  # Assert
  let isCancelled = cancelled.status is Cancelled
```

```pseudo title="Prefer"
test "should cancel the order"
  # Arrange
  let order = createOrder()
  # Act
  let cancelled = cancel(order)

  # Assert
  assert cancelled.status is Cancelled
```
