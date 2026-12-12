---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: program-file
with: []
tightens: null
---

No **program file** but a **store schema file** carries the **store schema file**'s **mark**,
`.schema`.

## Why

Code of another kind under the mark is read by the tool that finds the store's schema by its name,
so the schema migration that tool generates adds to the store what it was never meant to hold.

## Examples

```text title="Avoid"
orders/
├── infrastructure/database/models/
│   └── order.schema
└── presentation/bindings/commands/
    └── place-order.schema   parses the request
```

```text title="Prefer"
orders/
├── infrastructure/database/models/
│   └── order.schema
├── presentation/bindings/commands/
│   └── place-order
└── contracts/
    └── order-placed.schema.json
```
