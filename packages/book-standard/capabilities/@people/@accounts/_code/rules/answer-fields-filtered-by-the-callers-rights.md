---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: answer
with: []
tightens: null
---

Every **answer** carries only the fields of an object its caller may see.

## Why

A caller allowed to see an object is not allowed every field of it, and one field too many leaks what the object hides.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/queries/get-order.use-case
function convertToOrderView(order, actor)
  return {
    id: order.id,
    lines: order.lines,
    total: order.total,
    costPrice: order.costPrice   # reaches every customer
  }
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/get-order.use-case
function convertToOrderView(order, actor)
  let view = { id: order.id, lines: order.lines, total: order.total }

  if checkIsPermitted(actor, ViewMargins) then
    return { ...view, costPrice: order.costPrice }

  return view
```
