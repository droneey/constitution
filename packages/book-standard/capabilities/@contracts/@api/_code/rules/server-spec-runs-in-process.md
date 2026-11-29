---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: spec}
with: []
tightens: test-runs-in-a-sandbox
---

Every unit or **integration spec** that drives a server drives it in the **spec**'s own **process**. Exempt: an **end-to-end spec**, and a **spec** that proves the server's own start or stop, which reach it as its callers or its **host** do.

## Why

A unit or an integration spec that starts the server apart reaches past what its case controls, and leaves a process behind when it fails.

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
