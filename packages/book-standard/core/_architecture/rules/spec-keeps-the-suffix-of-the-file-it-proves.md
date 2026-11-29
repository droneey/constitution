---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: spec}
with: []
tightens: null
---

Every **spec** keeps the **role suffix** of the **file** it proves, before its own.

## Why

A spec that drops its file's suffix, as one named after the order that proves the order's aggregate root, is not found beside the role it proves, and the tool that pairs specs with their files by name passes it.

## Examples

```text title="Avoid"
features/orders/domain/order/entities/
├── order.aggregate
└── __tests__/
    └── order.test
```

```text title="Prefer"
features/orders/domain/order/entities/
├── order.aggregate
└── __tests__/
    └── order.aggregate.test
```
