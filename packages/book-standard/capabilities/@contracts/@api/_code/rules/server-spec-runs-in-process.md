---
level: must
fact-type: code-reaches-outside-system
about:
  role: code
  concept: spec
with: []
tightens: test-runs-in-a-sandbox
---

Every unit or **integration spec** that drives a server drives it in the **spec**'s own **process**, through its real middleware and parsing. It never calls a **handler** directly. Every **spec** that starts a server has it listen on a loopback endpoint the system chooses, never one it picks itself. Exempt: from the first two sentences, an **end-to-end spec**, and a **spec** that proves the server's own start or stop, which reach it as its callers or its **host** do.

## Why

A spec that starts the server apart leaves a process behind, one that skips the middleware passes faults a caller's request meets, and one that picks its endpoint collides with another run's.

## Examples

```pseudo title="Avoid"
test "should list the customer's orders"
  # Arrange
  let server = spawnProcess("serve-orders-api")
  # Act
  let answer = call(server.address, "listOrders", { customerId: "cus-1" })

  # Assert
  assert answer.items.length is 2
```

```pseudo title="Prefer"
test "should list the customer's orders"
  # Arrange
  let server = startServer(createOrdersApi(fakeAdapters), { host: loopback, port: 0 })
  # Act
  let answer = call(server.address, "listOrders", { customerId: "cus-1" })

  # Assert
  assert answer.items.length is 2
```
