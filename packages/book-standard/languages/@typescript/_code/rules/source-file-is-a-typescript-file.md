---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **source** **file** is a **typed file**, never a JavaScript **file**. Exempt: a **file** a **framework** or a **tool** reads by its spelling, which its **chapter** names.

## Why

A JavaScript file among the sources carries no types, so it escapes every check of them and hands the typed files values no check saw.

## Examples

```text title="Avoid"
src/features/orders/domain/order/
├── entities/
│   └── order.aggregate.ts
└── value-objects/
    └── order-number.value-object.js
```

```text title="Prefer"
src/features/orders/domain/order/
├── entities/
│   └── order.aggregate.ts
└── value-objects/
    └── order-number.value-object.ts
```
