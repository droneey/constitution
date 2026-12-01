---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: shared-data-unit
with: []
tightens: null
---

Every group's **shared package** holds only data the group's **languages** share, never **code**.

## Why

Code in the shared package belongs to no language's package, so no language builds or checks it, and data no language owns, copied into each instead, drifts apart.

## Examples

```text title="Avoid"
packages/invoices/shared/
├── invoice.schema.json
├── cases/
└── validate.ts        code no language package builds
```

```text title="Prefer"
packages/invoices/shared/
├── invoice.schema.json
└── cases/
    ├── valid-invoice.json
    └── missing-total.json
```
