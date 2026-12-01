---
level: should
fact-type: code-offers-code
about:
  role: offerer
  concept: contract
with: []
tightens: null
---

Every **contract** is shared by all the callers of its role, even when each calls only part of it.

## Why

A contract cut per caller multiplies contracts that change together — the interface segregation principle.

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
