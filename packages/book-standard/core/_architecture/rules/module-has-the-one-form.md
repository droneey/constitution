---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: folder-module
with: []
tightens: null
---

Every **source** of a **package** others import, **feature**, **composition module**, **lib**,
and **folder** of a **module** in a **shared layer**
or in a **role folder** has the one form of a **folder module**, at any depth.

## Why

A folder module laid out its own way must be learned before it is read,
and a role folder that means one thing here
and another there misleads the reader who knows it from elsewhere.

## Examples

```text title="Tree"
src/
├── features/orders/              a feature
│   ├── domain/order/
│   │   └── entities/             a role folder: the same form
│   │       ├── order.aggregate
│   │       ├── order-line.entity
│   │       └── <surface>
│   ├── presentation/
│   └── <surface>
└── libs/retries/                 a lib: the same form
    ├── retry.utils
    └── <surface>
```
