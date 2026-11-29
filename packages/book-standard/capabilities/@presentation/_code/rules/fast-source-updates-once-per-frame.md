---
level: should
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: state}
with: []
tightens: null
---

Every **fast source** updates a **screen**'s **state** at most once a frame, its **events** folded in batches.

## Why

Dozens of updates a second redraw nothing the user can see and starve everything else.

## Examples

```pseudo title="Avoid"
priceStream.onMessage(function(tick)
  setPrices(prices => applyTick(prices, tick)))
```

```pseudo title="Prefer"
let pending = []

priceStream.onMessage(function(tick)
  pending.push(tick))

onEveryFrame(function()
  if pending is not empty then
    setPrices(prices => applyTicks(prices, pending.takeAll())))
```
