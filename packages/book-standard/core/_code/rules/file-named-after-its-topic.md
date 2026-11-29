---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: file}
with: []
tightens: null
---

Every **file** is named after its **topic**.

## Why

A file named for anything but its topic sends the reader who looks for that topic to another file.

## Examples

```text title="Avoid"
invoices/domain/
└── calculations        holds only computeInvoiceTotal
```

```text title="Prefer"
invoices/domain/
└── invoice-total       holds computeInvoiceTotal
```
