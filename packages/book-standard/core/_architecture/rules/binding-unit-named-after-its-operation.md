---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: binding-unit
with: []
tightens: null
---

Every **binding unit** is named after the **operation** it binds.

## Why

A binding unit named after its screen or its transport hides which operation it binds, and a second binding of the same operation is not found beside it.

## Examples

```text title="Avoid"
features/orders/presentation/bindings/commands/
├── checkout-page
└── orders-post-route
```

```text title="Prefer"
features/orders/presentation/bindings/commands/
├── place-order
└── cancel-order
```
