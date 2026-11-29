---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reacher, concept: code}
with: []
tightens: null
---

All **code** outside a **folder module**, or outside any other **folder** with a **surface**, reaches it only through its **surface**. Exempt: a **spec**, as it takes the **fake** and the **contract suite** that sit beside a **port**, a **fixture**, as it reaches past a **surface** to build the **value** it builds, and the **composition root**'s **import** of an **adapter module**'s **surface**, as it wires each **adapter** in.

## Why

A caller that reaches past a surface depends on what the folder module never offered, and breaks when it changes — information hiding.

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
