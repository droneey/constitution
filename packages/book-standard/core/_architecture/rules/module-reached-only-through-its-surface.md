---
level: must
fact-type: artefact-reached-through-artefact
about:
  role: reacher
  concept: code
with: []
tightens: null
---

All **production code** outside a **folder** with a **surface** reaches it only through a
**surface** it offers, never through an inner **file**.

## Why

A caller that reaches past a surface depends on what the folder module never offered,
and breaks when it changes — information hiding.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/check-out.use-case
import PlaceOrder from
  "features/orders/application/use-cases/commands/place-order.use-case"
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/check-out.use-case
import PlaceOrder from "features/orders"
```
