---
level: must
fact-type: value-has-type
about:
  role: value
  concept: exact-quantity
with: []
tightens: null
---

Every **exact quantity** carries its currency or its unit of measure in its **type**,
never in its **name** alone.

## Why

An amount whose currency only its name gives is added to one in another currency,
and the sum looks like correct code.

## Examples

```pseudo title="Avoid"
type Invoice = {
  totalEur: Decimal,
  shippingUsd: Decimal,
}

let amountDue = invoice.totalEur + invoice.shippingUsd
```

```pseudo title="Prefer"
type Invoice = {
  total: Money,
  shipping: Money,
}

let amountDue = Money.add(invoice.total, invoice.shipping)
```
