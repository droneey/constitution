---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: key-factory
with: []
tightens: null
---

Every **feature**'s **key factory**, and each **composition module**'s, lives in `cache.ts`,
in the `${parameter.piece}/` of its **presentation**'s `${parameter.binding-unit}/`.

## Why

A key factory kept beside one binding unit is copied by the next one that needs its keys,
and the two copies drift, so an invalidation misses the read it should refresh.

It builds on `write-invalidates-what-it-changed`.

## Examples

```text title="Avoid"
features/orders/presentation/bindings/
├── queries/
│   ├── order-keys.ts
│   ├── show-order.hooks.ts
│   └── index.ts
└── index.ts
```

```text title="Prefer"
features/orders/presentation/bindings/
├── queries/
│   ├── show-order.hooks.ts
│   └── index.ts
├── shared/
│   ├── cache.ts
│   └── index.ts
└── index.ts
```
