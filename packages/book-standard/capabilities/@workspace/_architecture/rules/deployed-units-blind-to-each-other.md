---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: package
with: []
tightens: null
---

No **package** of `${parameter.deployed-unit}/` imports another **package** of
`${parameter.deployed-unit}/`.

## Why

A package that knows another cannot be released, changed or removed alone;
what two of them need goes to `packages/`.

## Examples

```pseudo title="Avoid"
# apps/shop-web/src/cart/cart-total
import priceCart from "@shop/api/pricing"
```

```pseudo title="Prefer"
# apps/shop-web/src/cart/cart-total
import priceCart from "@shop/pricing"

# apps/shop-api/src/orders/order
import priceCart from "@shop/pricing"
```
