---
level: should
fact-type: occurrence-makes-artefact
about: {role: artefact, concept: type}
with: []
tightens: null
---

Every **type** generated from shared data is made by a step of the **package** of its **language**. No step of the **package** that holds the data makes it.

## Why

A step in the package of the shared data runs every language's generator from a package that builds none of them, so it changes whenever any language's tools do, and its output lands where no package of that language builds or checks it.

It builds on `generated-file-made-by-its-own-step`.

## Examples

```text title="Avoid"
packages/invoices/
├── shared/
│   ├── invoice.schema.json
│   └── build: generate ../typescript/src/invoice.ts
│              generate ../python/src/invoice.py
├── typescript/
└── python/
```

```text title="Prefer"
packages/invoices/
├── shared/
│   └── invoice.schema.json
├── typescript/
│   └── build: generate src/invoice.ts from the schema
└── python/
    └── build: generate src/invoice.py from the schema
```
