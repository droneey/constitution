---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: schema}
with: []
tightens: null
---

Every **schema** of a **shared format** is kept in the **repository**, or generated from **code** kept there.

## Why

A schema kept elsewhere cannot change in the change that changes its format, so the two drift, and the specs check the writer against a schema its readers no longer have.

## Examples

```text title="Avoid"
orders/
├── contracts/
│   └── README.md        schema: see the platform wiki
└── src/
```

```text title="Prefer"
orders/
├── contracts/
│   └── order-placed.schema.json
└── src/
```
