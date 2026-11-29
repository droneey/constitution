---
level: must
fact-type: code-reads-runtime-entity
about: {role: read, concept: store}
with: []
tightens: null
---

No **store** lags behind the **commands** but one that a **queries port** reads, such as a replica or an index.

## Why

A repository that read a store that lags would decide a command on a state already changed, and answer a fact its command needs, such as whether a name is taken, from before the change that took it — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# root/orders
let orderRepository = createOrderRepository(replica)  # decides commands on a lagging copy
let orderQueries = createOrderQueries(replica)
```

```pseudo title="Prefer"
# root/orders
let orderRepository = createOrderRepository(primary)
let orderQueries = createOrderQueries(replica)
```
