---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: set-member}
with: []
tightens: null
---

Every **member** of a **closed set** the **program** names is reached by its **name**, never as a **literal** repeated at each use.

## Why

A literal repeated at each use is changed in some places and missed in others, where a name is followed by a search, a rename and the type checker.

## Examples

```pseudo title="Avoid"
if order.status is "shipped" then
  return CannotCancelError({ orderId: order.id })

let label = labels["shipped"]
```

```pseudo title="Prefer"
if order.status is OrderStatus.Shipped then
  return CannotCancelError({ orderId: order.id })

let label = labels[OrderStatus.Shipped]
```
