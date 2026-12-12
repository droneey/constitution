---
level: should
fact-type: artefact-has-measure
about:
  role: artefact
  concept: function
with: []
tightens: null
---

Every **function** has a **cognitive complexity** of at most
`${parameter.max-cognitive-complexity}`, as the **check** measures it.

## Why

Past this complexity a reader can no longer hold every path through a function at once,
so a change to one path breaks another unseen, however short the function is.

## Examples

```pseudo title="Avoid"
function computeShippingFee(order)
  if order.country is Home then
    if order.weight > HEAVY_KG then
      if order.isExpress then
        return EXPRESS_HEAVY_FEE
      else
        return HEAVY_FEE
    else
      if order.isExpress then
        return EXPRESS_FEE
      else
        if order.total > FREE_SHIPPING_FROM then
          return ZERO_FEE
        ...
```

```pseudo title="Prefer"
function computeShippingFee(order)
  if order.country is not Home then
    return computeAbroadFee(order)

  if order.total > FREE_SHIPPING_FROM then
    return ZERO_FEE

  return HOME_FEES[classifyWeight(order.weight)][order.speed]
```
