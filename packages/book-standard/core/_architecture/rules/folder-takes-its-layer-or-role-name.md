---
level: must
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: folder
with: []
tightens: null
---

Every **folder** takes the **name** the vocabulary gives its **layer** or role,
wherever one names its purpose.
A **layer**'s **name** is a fixed **word** whatever its grammatical number.

## Why

A folder named its own way hides its place in the tree,
and the settings that find a layer or a role by name miss it.

## Examples

```text title="Avoid"
src/
├── feature/
│   └── orders/
│       ├── domain/
│       │   ├── models/
│       │   └── exceptions/
│       └── app/
│           └── ports/
└── common/
```

```text title="Prefer"
src/
├── features/
│   └── orders/
│       ├── domain/order/
│       │   ├── entities/
│       │   └── errors/
│       └── application/
│           └── contracts/
└── shared/
```
