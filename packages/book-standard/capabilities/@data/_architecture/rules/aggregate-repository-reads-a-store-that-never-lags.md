---
level: must
fact-type: code-reads-runtime-entity
about: {role: reader, concept: aggregate-repository}
with: []
tightens: null
---

Every **aggregate repository** reads a **store** that never lags behind the **commands**.

## Why

A repository that read a store that lags would decide a command on a state already changed, and answer a fact its command needs, such as whether a name is taken, from before the change that took it — command–query responsibility segregation.

## Examples

```pseudo title="Avoid"
# root/orders
let orderRepository = createOrderRepository(replica)  # decides commands on a lagging copy
```

```pseudo title="Prefer"
# root/orders
let orderRepository = createOrderRepository(primary)
```
