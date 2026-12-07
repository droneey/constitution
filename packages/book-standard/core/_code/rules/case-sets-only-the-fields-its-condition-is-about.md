---
level: should
fact-type: case-exercises-value
about:
  role: case
  concept: case
with: []
tightens: null
---

Every **case** sets in a **fixture** only the fields its condition is about.

## Why

A case that sets every field hides the one it is about among the rest.

## Examples

```pseudo title="Avoid"
test "should refuse to ship when the order is unpaid"
  # Arrange
  let order = createOrder({ id: "order-7", total: 12,
    currency: "EUR", customerId: "customer-3", status: Placed })
  # Act
  let failure = thrownBy(function() shipOrder(order))

  # Assert
  assert failure is OrderNotPaidError({ orderId: "order-7" })
```

```pseudo title="Prefer"
test "should refuse to ship when the order is unpaid"
  # Arrange
  let order = createOrder({ status: Placed })
  # Act
  let failure = thrownBy(function() shipOrder(order))

  # Assert
  assert failure is OrderNotPaidError({ orderId: order.id })
```
