---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: adapter
with: []
tightens: null
---

Every **adapter**'s **file** reaches nothing outside the **program** as it loads: it builds no **client** and opens no connection.

## Why

An adapter that connects as it loads reaches its system in every spec and tool that imports it.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
# built when the module loads
let client = new DatabaseClient(databaseUrl)

let orderRepository = {
  find: function(orderId, context)
    return restore(parseOrderRow(
      client.get(orderId, { signal: context.signal })))
}
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function createOrderRepository(client)
  return {
    find: function(orderId, context)
      return restore(parseOrderRow(
        client.get(orderId, { signal: context.signal })))
  }

# root/orders
let client = new DatabaseClient(config.databaseUrl)

stop.release(client)

let repository = createOrderRepository(client)
```
