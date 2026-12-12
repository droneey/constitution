---
level: should
fact-type: value-built-by-code
about:
  role: builder
  concept: fixture
with: []
tightens: null
---

Every **fixture** builds a **valid value** by default.

## Why

A fixture that builds an invalid value makes every case build its own value whole —
a test data builder.

## Examples

```pseudo title="Avoid"
test "should refund a paid order"
  # Arrange
  let order = { id: "order-7",
    userId: "user-3", total: 12,
    lines: [{ sku: "mug", quantity: 1 }],
    currency: "EUR", status: Paid }
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund
    is createRefund({ total: 12 })
```

```pseudo title="Prefer"
# __tests__/orders.fixtures
function createOrder(overrides)
  return { id: "order-7", total: 12,
    status: Draft, ...overrides }

test "should refund a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  # Act
  let refund = refundFor(order)

  # Assert
  assert refund
    is createRefund({ total: 12 })
```
