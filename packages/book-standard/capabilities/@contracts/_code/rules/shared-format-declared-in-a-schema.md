---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: shared-format
with: []
tightens: null
---

Where its form has a **schema** language, every **shared format** is declared in a **schema** a machine reads. That **schema** is kept in the **repository**, or generated from **code** kept there.

## Why

A format declared in prose is read differently by each reader — a published language.

## Examples

```text title="Avoid"
features/invoices/infrastructure/files/
├── dtos/
│   └── invoice-file.dto
├── invoice-export.adapter
└── README.md            the file's format, in prose
```

```text title="Prefer"
features/invoices/infrastructure/files/
├── dtos/
│   ├── invoice-file.dto
│   └── invoice-file.schema.json
└── invoice-export.adapter
```
