---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: query
with: []
tightens: null
---

Every **query** returns an **aggregate**, **entity** or **value object** as it is,
and a **read model** only where its caller needs data joined across **aggregates**, a total,
or more **aggregates** than one bounded page.

## Why

A read model that wraps one aggregate copies its data and leaves its predicates behind,
so its caller decides again what the aggregate already answers — you aren't gonna need it.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-queries.port
type OrderDetails = {
  id: OrderId,
  status: OrderStatus,
  lines: List<OrderLine>,
}

type OrderQueriesPort = {
  find: function(OrderId, CallContext): OrderDetails | <absent>
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-queries.port
type OrderQueriesPort = {
  find: function(OrderId, CallContext): Order | <absent>
}
```
