---
level: must
fact-type: data-port-serves-value
about: {role: port, concept: aggregate-repository}
with: []
tightens: null
---

Every **aggregate repository** loads, saves and removes an **aggregate** whole, and offers no **operation** that changes or removes one part of it in the **store**, such as a field, a status or an **inner entity**.

## Why

A change the store applies to one part skips the transition that checks it, and the invariant then holds only in the code that remembered it — the repository pattern.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  save: function(Order, OrderEvent[], CallContext),
  markShipped: function(OrderId, CallContext),
  removeLine: function(OrderId, LineId, CallContext)
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  save: function(Order, OrderEvent[], CallContext),
  remove: function(Order, CallContext)
}
```
