---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component**'s **folder** **name** carries its location. It takes no prefix in `libs/ui`, `shared/ui` and the **program's presentation**, the **feature**'s **name** in a **feature**, the **composition module**'s **name** in a **composition module**, and on a sub-component the **name** of the **component** that holds it. Every **event callback** a **component** takes is named `on<Event>` for the **event** it answers, never by an action verb, a `handle` **name** or a bare past tense such as `submitted`.

## Why

A component named without its location must be opened to learn where it comes from, and two components of one name in different homes are taken for one.

## Examples

```text title="Avoid"
src/features/
├── orders/presentation/components/
│   └── status-badge/
│       └── components/
│           └── icon/
└── invoices/presentation/components/
    └── status-badge/
```

```text title="Prefer"
src/features/
├── orders/presentation/components/
│   └── orders-status-badge/
│       └── components/
│           └── orders-status-badge-icon/
└── invoices/presentation/components/
    └── invoices-status-badge/
```
