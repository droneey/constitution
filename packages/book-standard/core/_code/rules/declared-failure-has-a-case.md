---
level: should
fact-type: case-produces-failure
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** a **boundary** declares has a **case** that produces it
and checks what the caller receives.

## Why

A failure path is the code least exercised by use, so it is the first to break unnoticed.

## Examples

```pseudo title="Avoid"
# cancelOrder declares OrderNotFoundError, and no case produces it
test "should cancel a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  let orderRepository = new OrderRepositoryFake([order])
  let cancelOrder = createCancelOrder({ orderRepository })
  # Act
  let cancelled = cancelOrder({ orderId: order.id }, createContext())

  # Assert
  assert cancelled.status is Cancelled
```

```pseudo title="Prefer"
test "should fail with OrderNotFoundError when the order does not exist"
  # Arrange
  let orderRepository = new OrderRepositoryFake()
  let cancelOrder = createCancelOrder({ orderRepository })
  let context = createContext()
  # Act
  let failure = thrownBy(function() cancelOrder({ orderId: "order-404" }, context))

  # Assert
  assert failure is OrderNotFoundError({ orderId: "order-404" })
```
