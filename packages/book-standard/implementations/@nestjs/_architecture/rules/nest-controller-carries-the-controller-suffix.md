---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: file}
with: []
tightens: file-carries-its-role-suffix
---

Every **controller** sits in a **file** that ends in `.controller.ts`.

## Why

A controller named otherwise hides its role, and the lint settings that let a controller's decorated constructor import its classes as values miss it.

## Examples

```text title="Avoid"
features/orders/presentation/
├── bindings/
│   ├── orders.ts
│   └── index.ts
└── module/orders.module.ts
```

```text title="Prefer"
features/orders/presentation/
├── bindings/
│   ├── orders.controller.ts
│   └── index.ts
└── module/orders.module.ts
```
