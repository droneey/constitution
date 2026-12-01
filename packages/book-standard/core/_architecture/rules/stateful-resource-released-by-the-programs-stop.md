---
level: must
fact-type: code-releases-resource
about:
  role: resource
  concept: resource
with: []
tightens: null
---

Every stateful **resource** the **composition root** builds is handed to the **program's stop**, which releases it.

## Why

A resource built where nothing knows to release it leaks at the program's stop, and holds a connection or a lock the next start then waits for.

## Examples

```pseudo title="Avoid"
# root/orders
let pool = createConnectionPool(config.databaseUrl)
let orderRepository = createOrderRepository(pool)
```

```pseudo title="Prefer"
# root/orders
let pool = createConnectionPool(config.databaseUrl)

stop.release(pool)

let orderRepository = createOrderRepository(pool)
```
