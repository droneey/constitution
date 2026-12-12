---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: amount-of-money
with: []
tightens: null
---

Every **amount of money** is shown in its own currency,
the **locale** changing only how it is written.

## Why

A price formatted in the reader's currency shows €10 as $10, a different sum of money.

## Examples

```pseudo title="Avoid"
# catalogue/presentation/bindings/queries/show-product
let price = formatMoney(product.price.amount, {
  currency: reader.locale.currency,
  locale: reader.locale
})
```

```pseudo title="Prefer"
# catalogue/presentation/bindings/queries/show-product
let price = formatMoney(product.price.amount, {
  currency: product.price.currency,
  locale: reader.locale
})
```
