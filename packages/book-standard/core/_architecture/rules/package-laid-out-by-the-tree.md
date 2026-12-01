---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: source-folder
with: []
tightens: null
---

Every **package**'s **source folder** is laid out by the tree, at every depth. The **source folder** holds only the **folders** of the tree and **role folders**; every **feature**, a **composition module** included, only its **layers**, **specs** and **surface**; every **domain layer** only **concept folders** and its ${parameter.piece}/, each holding **role folders**; every **application layer** and every **presentation** only **role folders**; and every **role folder** of a **domain layer** or of the **kernel** holds its **files** flat. Each of them may also hold, at any depth, the **folders** its **open sets**' own layouts give their **members**, **folders** of their own that hold a **pipeline**'s **runner** with its ${parameter.pipeline-step}/ or a **use case** with its ${parameter.port-callback}/, and, in a **language** whose visibility works by its own **unit** of encapsulation rather than by **file**, **concepts** made one such **unit**, each with its transitions as its root's **methods**.

## Why

A source laid out its own way must be searched before it is changed, and a loose file belongs to no layer the import rules see, so they pass it unchecked.

## Examples

```text title="Avoid"
features/orders/
├── domain/
│   └── order.aggregate
├── infrastructure/database/
│   ├── order-repository.adapter
│   └── <surface>
├── order-row.dto
└── <surface>
```

```text title="Avoid"
features/orders/application/
├── place-order.use-case
└── contracts/
    └── payment.port
```

```text title="Avoid"
features/orders/domain/order/entities/
└── order/
    └── order.aggregate
```

```text title="Prefer"
features/orders/
├── domain/
│   └── order/
│       ├── entities/
│       │   └── order.aggregate
│       └── transitions/
│           └── order.transitions
├── infrastructure/database/
│   ├── dtos/
│   │   └── order-row.dto
│   ├── order-repository.adapter
│   └── <surface>
└── <surface>
```

```text title="Prefer"
features/orders/application/
├── use-cases/commands/
│   └── place-order.use-case
└── contracts/
    └── payment.port
```

```text title="Prefer"
features/orders/domain/order/entities/
├── order.aggregate
└── order-line.entity
```
