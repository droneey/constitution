---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: aggregate-repository}
with: []
tightens: null
---

Every **aggregate repository** is named after its **aggregate**, in the singular, with ${parameter.repository-word} just before its **role word**, as `OrderRepositoryPort` is and never `OrdersRepositoryPort` or `OrderStorePort`.

## Why

A data port named off its word hides which side it serves, and the check that keeps the sides apart by the names they import passes it.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-store.port
type OrderStorePort = {
  find: function(OrderId, CallContext): Order or <absent>,
  save: function(Order, OrderEvent[], CallContext)
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-repository.port
type OrderRepositoryPort = {
  find: function(OrderId, CallContext): Order or <absent>,
  save: function(Order, OrderEvent[], CallContext)
}
```
