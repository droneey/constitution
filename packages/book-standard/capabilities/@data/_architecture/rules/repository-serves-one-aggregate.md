---
level: must
fact-type: data-port-serves-value
about:
  role: port
  concept: aggregate-repository
with: []
tightens: null
---

Every **aggregate repository** serves one **aggregate** through its **aggregate** root,
never an **inner entity**, a table or a **feature**.
It loads, saves and removes its **aggregate** whole,
and offers no **operation** that changes or removes one part of it in the **store**,
such as a field, a status or an **inner entity**.

## Why

A repository that serves an inner entity,
a table or a whole feature lets a command load and save past the root
that keeps the aggregate's invariants — the repository pattern.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-line-repository.port
type OrderLineRepositoryPort = {
  find: function(OrderLineId, CallContext): OrderLine or <absent>,
  save: function(OrderLine, OrderEvent[], CallContext)
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  save: function(Order, OrderEvent[], CallContext)
}
```
