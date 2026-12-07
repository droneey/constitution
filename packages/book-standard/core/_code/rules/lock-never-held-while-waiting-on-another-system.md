---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: lock
with: []
tightens: null
---

Every **lock** is released before its holder waits on a system other than the one that holds it. Exempt: a **lock** held across a wait on a system that at no time waits on the **program**, where a **timeout** on that wait, or a lease that ends the **lock** once its holder stops, bounds it.

## Why

A lock held while waiting on another system stalls every piece of work that needs it for as long as that system takes, and deadlocks it when that system waits on the program; the exempted case bounds that wait by a timeout or a lease that cannot outlive its holder — deadlock avoidance.

## Examples

```pseudo title="Avoid"
function reserveStock(order, context)
  using stockLock = lock(stock)
  let quote = call shipping.quote(order.address, context)
  # warehouses reads stock from this program before it answers
  let warehouse = call warehouses.findNearest(quote.region, context)

  stock.reserve(order.lines, warehouse)
```

```pseudo title="Prefer"
function reserveStock(order, context)
  let quote = call shipping.quote(order.address, context)
  let warehouse = call warehouses.findNearest(quote.region, context)

  using stockLock = lock(stock)
  stock.reserve(order.lines, warehouse)
```
