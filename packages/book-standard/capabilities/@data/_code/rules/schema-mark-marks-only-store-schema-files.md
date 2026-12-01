---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: null
---

No **file** but a **store schema file** carries the **store schema file**'s **mark**, `.schema`. Exempt: a **file** that is a **document** written in a **schema** language that declares another **shared format**, whose **extension** tells it apart from **code**.

## Why

Code of another kind under the mark is read by the tool that finds the store's schema by its name, so the schema migration that tool generates adds to the store what it was never meant to hold.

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
