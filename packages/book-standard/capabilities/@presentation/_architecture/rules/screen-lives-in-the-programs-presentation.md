---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: screen
with: []
tightens: null
---

Every **screen** is a **page** of the **program**, in the **program's presentation**, whatever **features** it shows. A **feature** and a **composition module** offer their **widgets**, **components** and **binding units**, never a **screen**.

## Why

A screen is a place in the product, not an operation of a feature nor a rule of the business, so one kept in a feature must move the day it shows a second.

It builds on `delivery-unit-beside-what-it-serves`.

## Examples

```text title="Avoid"
src/features/orders/presentation/
├── bindings/
├── components/
├── screens/
│   └── order-screen/
└── widgets/
```

```text title="Prefer"
src/
├── presentation/screens/
│   └── order-screen/
└── features/orders/presentation/
    ├── bindings/
    ├── components/
    └── widgets/
```
