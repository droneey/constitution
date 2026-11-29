---
level: should
fact-type: value-built-by-code
about: {role: builder, concept: fixture}
with: []
tightens: null
---

Every **fixture** takes the field **values** a **case** sets in place of its defaults.

## Why

A fixture that takes no field values makes every case that needs one field of its own build its value whole — a test data builder.

## Examples

```pseudo title="Avoid"
# __tests__/orders.fixtures
function createOrder()
  return { id: "order-7", total: 12, status: Draft }

test "should refund a paid order"
  # Arrange
  let order = { id: "order-7", total: 12, status: Paid }
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund.total is 12
```

```pseudo title="Prefer"
# __tests__/orders.fixtures
function createOrder(overrides)
  return { id: "order-7", total: 12, status: Draft, ...overrides }

test "should refund a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund.total is 12
```
