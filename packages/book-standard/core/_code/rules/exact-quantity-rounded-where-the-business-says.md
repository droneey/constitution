---
level: must
fact-type: rounding-applies-to-value
about: {role: value, concept: exact-quantity}
with: []
tightens: null
---

Every **exact quantity** is rounded only where the business says.

## Why

A rounding at a step nobody chose moves money in a direction nobody can account for.

## Examples

```pseudo title="Avoid"
function computeLineNet(line)
  return roundToCents(line.unitPrice * line.quantity, TAX_ROUNDING)

function computeInvoiceTax(invoice)
  return roundToCents(sum(invoice.lines, computeLineNet) * invoice.vatRate, TAX_ROUNDING)
```

```pseudo title="Prefer"
function computeLineNet(line)
  return line.unitPrice * line.quantity

# Why: the tax office rounds the tax once, on the invoice's net total
function computeInvoiceTax(invoice)
  return roundToCents(sum(invoice.lines, computeLineNet) * invoice.vatRate, TAX_ROUNDING)
```
