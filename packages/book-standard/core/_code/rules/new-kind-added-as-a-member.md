---
level: should
fact-type: set-has-member
about:
  role: member
  concept: set-member
with: []
tightens: null
---

Every new kind of an **open set** is added as a new **member** with its **registration**. The **code** that handles its other **members** is left as it is.

## Why

Code edited for each new member breaks the existing members whenever one is added — the open–closed principle.

## Examples

```pseudo title="Avoid"
function exportInvoice(invoice, format)
  if format is Pdf then
    return renderPdf(invoice)

  if format is Csv then
    return formatCsv(invoice)

  # each new format edits this
  if format is Xml then
    return formatXml(invoice)
```

```pseudo title="Prefer"
let exporters = {
  Pdf: renderPdf,
  Csv: formatCsv,
  Xml: formatXml
}

function exportInvoice(invoice, format)
  return exporters[format](invoice)
```
