---
level: should
fact-type: test-code-proves-artefact
about: {role: test-code, concept: assertion}
with: []
tightens: null
---

Every **assertion** of a **case** checks an outcome a caller observes, such as a returned **value**, a changed **state** or what a **user** sees. Exempt: an **assertion** of a **call** on a **fake**, where the **call** itself is the **behaviour**.

## Why

A test of calls breaks when the implementation changes and passes when the behaviour breaks behind the same calls.

## Examples

```pseudo title="Avoid"
test "should cancel a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  let orderRepository = new OrderRepositoryFake([order])
  let cancelOrder = createCancelOrder({ orderRepository })
  let context = createContext()

  # Act
  cancelOrder({ orderId: order.id }, context)
  # Assert
  assert orderRepository.updates is [order.id]
```

```pseudo title="Prefer"
test "should cancel a paid order"
  # Arrange
  let order = createOrder({ status: Paid })
  let orderRepository = new OrderRepositoryFake([order])
  let cancelOrder = createCancelOrder({ orderRepository })
  let context = createContext()

  # Act
  cancelOrder({ orderId: order.id }, context)
  # Assert
  assert orderRepository.find(order.id).status is Cancelled
```
