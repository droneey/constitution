---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: package}
with: []
tightens: null
---

Every **package** of the **repository** is reached only by its **name**, through its **published entries**. Another **package** and a command the root's **manifest** declares alike reach it so, never by a **path** into its **folder**.

## Why

A path inside a package is not part of its contract, and an import by path proves an entry no consumer can reach.

It builds on `dependency-reached-through-its-published-entries`.

## Examples

```pseudo title="Avoid"
# apps/shop-api/src/orders/order
import formatMoney from "../../../../packages/money/src/format/format-money"
```

```pseudo title="Prefer"
# apps/shop-api/src/orders/order
import formatMoney from "@shop/money/format"
```
