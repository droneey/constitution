---
level: must
fact-type: code-releases-resource
about:
  role: resource
  concept: resource
with: []
tightens: null
---

Every stateful **resource** the **composition root** builds is handed to the **program's stop**, which releases it. The **program's stop** first closes what takes **work** in, such as a listener or a message consumer, and then releases every other **resource** in the reverse of the order the **composition root** built them.

## Why

A resource built where nothing knows to release it leaks at the program's stop, and holds a connection or a lock the next start then waits for, while a part released under work still taken, or before the parts that use it, turns a clean stop into failures.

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
