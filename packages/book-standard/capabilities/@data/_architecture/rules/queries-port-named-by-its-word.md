---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: queries-port}
with: []
tightens: null
---

Every **queries port** is named after the **aggregate** it reads or, when it reads several, its **feature**, in the singular, with ${parameter.queries-word} just before its **role word**, as `OrderQueriesPort` is and never `OrdersQueriesPort`.

## Why

A data port named off its word hides which side it serves, and the check that keeps the sides apart by the names they import passes it.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-reads.port
type OrderReadsPort = {
  list: function(CustomerId, Page, CallContext): OrderListItem[]
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-queries.port
type OrderQueriesPort = {
  list: function(CustomerId, Page, CallContext): OrderListItem[]
}
```
