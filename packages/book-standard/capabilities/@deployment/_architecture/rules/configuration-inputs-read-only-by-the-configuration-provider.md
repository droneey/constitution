---
level: must
fact-type: code-uses-value
about: {role: code, concept: code}
with: []
tightens: null
---

Only the **configuration provider** reads the **configuration inputs**, and an **entry file** passes them on unread. Exempt: a **spec**.

## Why

A unit that reads environment variables or a settings file itself depends on its host through a read no signature shows, so a spec cannot drive it without setting them. A spec is left free to read them, to drive the program.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
function createOrderRepository(client)
  let table = env("ORDERS_TABLE")

  return {
    find: function(orderId, context)
      return restore(parseOrderRow(
        client.get(table, orderId, { signal: context.signal })))
  }
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
function createOrderRepository({ client, table })
  return {
    find: function(orderId, context)
      return restore(parseOrderRow(
        client.get(table, orderId, { signal: context.signal })))
  }

# infrastructure/config
let Config = { databaseUrl: Url, ordersTable: TableName }

function parseConfig(env)
  return parse(Config, env)

# root/orders
let config = parseConfig(env)
let client = new StoreClient(config.databaseUrl)

stop.release(client)

let orderRepository = createOrderRepository({ client, table: config.ordersTable })
```
