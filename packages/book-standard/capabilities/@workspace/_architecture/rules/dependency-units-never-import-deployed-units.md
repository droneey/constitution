---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: package
with: []
tightens: dependency-points-toward-stability
---

No **package** of `${parameter.dependency-unit}/` imports a **package** of
`${parameter.deployed-unit}/`.

## Why

The more packages need a piece, the more stable it must be,
and an import of an app makes it change whenever that app does — the stable dependencies principle.

## Examples

```pseudo title="Avoid"
# packages/invoices/src/invoice
import OrderTotal from "@shop/api/orders"
```

```pseudo title="Prefer"
# packages/invoices/src/invoice
import Money from "@shop/money"
```
