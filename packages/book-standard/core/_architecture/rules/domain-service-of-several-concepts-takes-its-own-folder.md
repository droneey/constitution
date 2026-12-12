---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: domain-service
with: []
tightens: null
---

Every **domain service** over the **aggregates** of several **concepts** sits in a
**concept folder** of its own.
It never sits in one of theirs or in the **domain layer**'s `${parameter.piece}/`.

## Why

A service of several concepts kept in one of them makes that concept know the others,
and one kept in `shared/` makes the shared part know concepts it must stay below.

## Examples

```text title="Avoid"
features/orders/domain/
├── order/
│   ├── entities/
│   └── services/
│       └── order-allocation.service      over orders and stock
└── stock/
    └── entities/
```

```text title="Prefer"
features/orders/domain/
├── order/
│   └── entities/
├── stock/
│   └── entities/
└── allocation/
    └── services/
        └── order-allocation.service
```
