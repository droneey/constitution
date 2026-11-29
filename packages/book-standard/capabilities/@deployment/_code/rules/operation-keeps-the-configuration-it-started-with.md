---
level: must
fact-type: code-uses-value
about: {role: code, concept: operation}
with: []
tightens: null
---

Every **operation** runs to its end on the **configuration set** it started with.

## Why

An operation that sees two sets mixes them, and does what neither set meant.

## Examples

```pseudo title="Avoid"
function quoteShipping(request, holder)
  let baseCents = priceByWeight(request.weightGrams, holder.readCurrent().ratePerKilo)

  return baseCents + computeSurcharge(baseCents, holder.readCurrent().fuelPercent)  # may read a newer set
```

```pseudo title="Prefer"
function quoteShipping(request, holder)
  let config = holder.readCurrent()
  let baseCents = priceByWeight(request.weightGrams, config.ratePerKilo)

  return baseCents + computeSurcharge(baseCents, config.fuelPercent)
```
