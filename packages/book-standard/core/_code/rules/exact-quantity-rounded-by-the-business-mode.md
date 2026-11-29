---
level: must
fact-type: rounding-applies-to-value
about: {role: rounding, concept: rounding}
with: []
tightens: null
---

Every **rounding** of an **exact quantity** takes the mode the business names.

## Why

A rounding mode nobody chose, such as a language's default, moves each amount in a direction the business never agreed to, and the differences add up.

## Examples

```pseudo title="Avoid"
function computeInvoiceTax(net, vatRate)
  return roundToCents(net * vatRate)
```

```pseudo title="Prefer"
const TAX_ROUNDING = HalfUp

function computeInvoiceTax(net, vatRate)
  return roundToCents(net * vatRate, TAX_ROUNDING)
```
