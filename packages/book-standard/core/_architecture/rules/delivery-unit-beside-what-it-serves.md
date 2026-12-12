---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: delivery-unit
with: []
tightens: null
---

Every **delivery unit** lives in the **program's presentation** when it spans several **features**
or **composition modules** or its **interface**'s **chapter** names it a **page** of the
**program**, and otherwise in the **presentation** of the **feature** or the **composition module**
whose **operations** it serves.

## Why

A delivery unit kept away from the operations it serves is changed in a second place whenever they
change — the common closure principle.

## Examples

```text title="Avoid"
src/
├── features/orders/
└── presentation/
    └── bindings/commands/
        └── cancel-order
```

```text title="Prefer"
src/
├── features/orders/presentation/
│   └── bindings/commands/
│       └── cancel-order
├── composition/checkout/presentation/
│   └── bindings/commands/
│       └── check-out
└── presentation/
    └── screens/
        └── order-screen
```
