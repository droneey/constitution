---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: module
with: []
tightens: null
---

Every Nest **module** lives in the `${parameter.framework-module-folder}/` of the **presentation**
it serves.
Exempt: the root's **module**,
`${parameter.composition-root}/${parameter.composition-root}.module.ts`,
one of the root's own **files**.

## Why

A module placed by habit is looked for in a different place in each program,
one outside its feature's presentation hides which feature it belongs to,
and the check of imports lets Nest's packages into a presentation and its `providers/` alone.

It builds on `delivery-unit-beside-what-it-serves`.

## Examples

```text title="Avoid"
src/
├── features/orders/
│   ├── application/
│   ├── presentation/bindings/orders.controller.ts
│   └── orders.module.ts
└── root/root.module.ts
```

```text title="Prefer"
src/
├── features/orders/
│   ├── application/
│   └── presentation/
│       ├── bindings/orders.controller.ts
│       └── module/orders.module.ts
└── root/root.module.ts
```
