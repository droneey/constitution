---
level: should
fact-type: code-makes-call
about:
  role: code
  concept: loop
with: []
tightens: null
---

Every **loop** that calls across a **process** boundary fetches its set in as few **calls**
as the other side allows, never one **call** per item.

## Why

One call per item multiplies the latency and the load by the size of the set,
and works only while the set is small.

## Examples

```pseudo title="Avoid"
function fetchCartPrices(cart)
  let prices = []

  for each line in cart.lines
    prices.add(catalog.findPrice(line.sku))

  return prices
```

```pseudo title="Prefer"
function fetchCartPrices(cart)
  let skus = cart.lines.map(line -> line.sku)

  return catalog.findPrices(skus)
```
