---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: aggregate-repository
with: []
tightens: null
---

Every **aggregate repository** and every **queries port** is named in the singular,
with its side's word just before its **role word**.
An **aggregate repository** is named after its **aggregate**, with `${parameter.repository-word}`,
as `OrderRepositoryPort` is and never `OrdersRepositoryPort` or `OrderStorePort`.
A **queries port** is named after the **aggregate** it reads or, when it reads several,
its **feature**, with `${parameter.queries-word}`,
as `OrderQueriesPort` is and never `OrdersQueriesPort`.

## Why

A data port named off its word hides which side it serves,
and the check that keeps the sides apart by the names they import passes it.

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
