---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: lock
with: []
tightens: null
---

Every **lock** is released before its holder waits on another system, and **locks** held at once are taken in one fixed order. Exempt: from the first demand, a **lock** held across one **call** that has a **timeout**, to a system that at no time waits on the **program**, while its holder takes no other **lock**; a **lock** a **store** holds within one of its **transactions**, while its holder waits on that **store** alone; and a **lock** held across its holder's **calls** to one target outside the **program**, the thing those **calls** change whatever systems it spans, while that target at no time waits on the **program**, the **lock**'s one use is to keep other **work** off the target as the holder changes it, and the **lock** ends by itself once its holder stops.

## Why

Locks taken in two orders deadlock under load, and a lock held while waiting on another system stalls every piece of work that needs it for as long as that system takes, and deadlocks it when that system waits on the program; the exempted cases bound that wait by a timeout, a store's own transaction or a lease that cannot outlive its holder — deadlock avoidance.

## Examples

```pseudo title="Avoid"
function reserveStock(order, context)
  using stockLock = lock(stock)
  let quote = call shipping.quote(order.address, context)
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
