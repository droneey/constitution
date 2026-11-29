---
level: should
fact-type: value-built-by-code
about: {role: builder, concept: composition-root}
with: []
tightens: null
---

The **composition root** builds every **adapter** apart from the other **adapters** over the same **client**.

## Why

Adapters built together leave the root no way to hand a port that only reads a client of its own, such as a replica's.

## Examples

```pseudo title="Avoid"
# root/orders
let { orderRepository, orderQueries } = createOrderAdapters(primaryClient)
```

```pseudo title="Prefer"
# root/orders
let orderRepository = createOrderRepository(primaryClient)
let orderQueries = createOrderQueries(replicaClient)
```
