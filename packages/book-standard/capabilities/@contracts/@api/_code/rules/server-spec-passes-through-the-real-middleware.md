---
level: should
fact-type: spec-proves-boundary
about: {role: spec, concept: spec}
with: []
tightens: spec-proves-one-boundary
---

Every unit or **integration spec** that drives a server reaches its **handlers** through the server's real middleware and parsing, never directly. What lies behind the **handler** is faked or real as the **spec**'s kind asks.

## Why

A spec that calls the handler directly skips the middleware and the parsing a caller's request goes through, so a fault there passes every spec.

## Examples

```pseudo title="Avoid"
test "should refuse an order with no lines"
  # Arrange
  let input = { lines: [] }
  # Act
  let answer = placeOrderHandler(input, fakeAdapters)

  # Assert
  assert answer.code is "order.no-lines"
```

```pseudo title="Prefer"
test "should refuse an order with no lines"
  # Arrange
  let server = startServer(createOrdersApi(fakeAdapters), { host: loopback, port: 0 })
  # Act
  let answer = call(server.address, "placeOrder", { lines: [] })

  # Assert
  assert answer.code is "order.no-lines"
```
