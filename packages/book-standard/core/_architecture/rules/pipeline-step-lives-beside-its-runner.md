---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: pipeline-step
with: []
tightens: null
---

Every **pipeline's step** lives in the `${parameter.pipeline-step}/` beside its **runner**,
the **use case** or the **domain service** that runs it, and nowhere else.
The **runner** and its `${parameter.pipeline-step}/` sit in a **folder** of their own.

## Why

A step kept apart from its runner is not found where its order is read,
and changes apart from the runner it changes with — the common closure principle.

## Examples

```text title="Avoid"
features/catalog/application/use-cases/commands/
├── import-catalog.use-case
├── read-rows
├── match-products
└── save-prices
```

```text title="Prefer"
features/catalog/application/use-cases/commands/
└── import-catalog/
    ├── steps/
    │   ├── read-rows
    │   ├── match-products
    │   ├── save-prices
    │   └── <surface>
    ├── import-catalog.use-case
    └── <surface>
```
