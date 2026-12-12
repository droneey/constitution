---
level: must
fact-type: failure-reaches-code
about:
  role: failure
  concept: defect
with: []
tightens: null
---

Every **defect** reaches its caller as a **defect**, never replaced by a fallback **value**.
Exempt: a **defect** inside an **optional part**,
replaced where that part is called by one fallback that shows the part as unavailable.

## Why

A defect handled like an expected failure hides the bug and corrupts the data that follows.

## Examples

```pseudo title="Avoid"
function computeInvoiceTotal(invoice)
  try
    return sumLines(invoice.lines)
  catch error
    return Money.createZero(invoice.currency)
```

```pseudo title="Prefer"
function computeInvoiceTotal(invoice)
  return sumLines(invoice.lines)
```
