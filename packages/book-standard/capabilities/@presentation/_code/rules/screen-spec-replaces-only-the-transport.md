---
level: should
fact-type: code-receives-dependency
about: {role: code, concept: screen-spec}
with: [integrations]
tightens: effect-faked-never-mocked
---

Every **screen spec** runs the real **code** down to the **remote transport**, and replaces only the **remote transport**, with **captured responses**. So does the **spec** of what reads or writes the **screen**'s data. Exempt: the **spec** of a **screen** that shows nothing the **remote system** gives.

## Why

A spec over a faked operation skips the data bindings, the code that talks to the remote system and the mapping, so a response the mapping gets wrong passes it.

## Examples

```pseudo title="Avoid"
test "should show the orders when they load"
  # Arrange
  let getOrders = fakeFunction(returns: [createOrder({ number: "A-17" })])

  # Act
  let screen = render(OrdersScreen(), { getOrders })

  # Assert
  assert screen.findByText("A-17") is not <absent>
```

```pseudo title="Prefer"
test "should show the orders when they load"
  # Arrange
  let transport = createRecordedTransport({ "GET /orders": "orders-list.response" })

  # Act
  let screen = render(OrdersScreen(), { transport })

  # Assert
  assert screen.findByText("A-17") is not <absent>
```
