---
level: should
fact-type: code-lies-in-artefact
about:
  role: container
  concept: feature
with: []
tightens: null
---

Every **behaviour** of the business lives in a **feature** or a **composition module**,
with its **layers**.

## Why

Behaviour kept outside a feature sits apart from the domain model,
the adapters and the binding units it belongs with, so the reader who changes it misses them.

## Examples

```text title="Avoid"
src/
├── features/orders/
└── shared/utils/
    └── refund-order.utils
```

```text title="Prefer"
src/
└── features/orders/
    └── application/use-cases/commands/
        └── refund-order.use-case
```
