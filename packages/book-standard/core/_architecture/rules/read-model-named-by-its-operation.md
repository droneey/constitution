---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: read-model
with: []
tightens: null
---

Every **read model** is named for the **operation** that returns it, never for a screen.

## Why

A read model named for a screen changes with that screen and is copied for the next.

## Examples

```pseudo title="Avoid"
# orders/application/contracts/order-queries.port
type OrdersTableRow = {
  id: OrderId,
  placedAt: Instant,
  total: Money,
  customerName: PersonName,
}

type OrderQueriesPort = {
  list: function(UserId, Page, CallContext): List<OrdersTableRow>
}
```

```pseudo title="Prefer"
# orders/application/contracts/order-queries.port
type ListedOrder = {
  id: OrderId,
  placedAt: Instant,
  total: Money,
  customerName: PersonName,
}

type OrderQueriesPort = {
  list: function(UserId, Page, CallContext): List<ListedOrder>
}
```
