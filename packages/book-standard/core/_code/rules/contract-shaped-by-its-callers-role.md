---
level: should
fact-type: code-offers-code
about:
  role: offerer
  concept: contract
with: []
tightens: null
---

Every **contract** offers what one role of caller needs, such as reading, **writing** or notifying, never the whole of what an **implementation** can do.

## Why

A contract wider than its role couples every caller to operations it never uses — the interface segregation principle.

## Examples

```pseudo title="Avoid"
type OrderStorePort = {
  find(id), list(page), save(order),
  remove(order), migrate(), backup()
}

# only reads, yet sees all six
function reportSales(store: OrderStorePort)
```

```pseudo title="Prefer"
type OrderQueriesPort = { list(page) }
type OrderRepositoryPort = {
  find(id), save(order), remove(order)
}
type OrderUpkeepPort = {
  migrate(), backup()
}

function reportSales(
  orders: OrderQueriesPort)
```
