---
level: should
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: program
with: []
tightens: null
---

Every **program** uses its **framework**'s **container** or none.
Where the **framework** brings none, the root connects the **program** by hand,
with no **container library**.

## Why

A container the framework does not impose adds only indirection between the root
and what it connects.

## Examples

```pseudo title="Avoid"
# root/main
import Container from "container-library"

let container = new Container()
container.register(OrderRepositoryPort, function() createOrderRepository(pool))
container.register(CancelOrder, function(c) createCancelOrder({ orderRepository: c.get(OrderRepositoryPort) }))
```

```pseudo title="Prefer"
# root/main
let orderRepository = createOrderRepository(pool)
let cancelOrder = createCancelOrder({ orderRepository })
```
