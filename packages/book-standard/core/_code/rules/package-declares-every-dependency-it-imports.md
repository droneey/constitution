---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: dependency
with: []
tightens: null
---

Every **package** declares in its own **manifest** every **dependency** it imports, never relying on one that another **manifest** or another **dependency** brings. Exempt: the **library** its **language** ships as its own.

## Why

An undeclared import works only while another declaration happens to bring it, and breaks the package when it is installed alone or that declaration goes.

## Examples

```text title="Avoid"
packages/invoices/manifest
  dependencies: money 1.4.0
packages/invoices/src/invoice-pdf
  import pdf-kit       brought by packages/reports
```

```text title="Prefer"
packages/invoices/manifest
  dependencies: money 1.4.0, pdf-kit 2.3.1
packages/invoices/src/invoice-pdf
  import pdf-kit
```
