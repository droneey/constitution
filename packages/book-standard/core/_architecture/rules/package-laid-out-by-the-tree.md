---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: source-folder
with: []
tightens: null
---

Every **package**'s **source folder** is laid out by the tree, at every depth.
Every **integration** lies in its **source folder**'s `${parameter.integration}/`,
which holds only **integrations**, the **code** only they use and their **specs**.
A **library** whose **code** knows nothing of a **product** holds no `${parameter.libs}/`:
its **source folder** holds only its **surface**,
its `${parameter.integration}/` and **folder modules**, its `${parameter.piece}/` among them,
one named `${parameter.test-entry}/` only for a **test entry**
and none named `${parameter.further-published-entry}/`,
and its **role folders** lie only inside these.
Every other **source folder** holds only the **folders** of the tree and **role folders**,
and its `${parameter.further-published-entry}/` holds every **further published entry** of its
**package** but an **integration**, each the **surface** of a **folder module** of its own, named
`${parameter.test-entry}/` for a **test entry** and only for one, and nothing else; every
**feature**, a **composition module** included, only its **layers**, **specs** and **surface**;
every **domain layer** only **concept folders** and its `${parameter.piece}/`, each holding
**role folders**; every **application layer** and every **presentation** only **role folders**; and
every **role folder** of a **domain layer** or of the **kernel** holds its **files** flat.
Each of them may also hold, at any depth,
the **folders** its **open sets**' own layouts give their **members**,
**folders** of their own that hold a **pipeline**'s **runner** with its
`${parameter.pipeline-step}/` or a **use case** with its `${parameter.port-callback}/`, and, in a
**language** whose visibility works by its own **unit** of encapsulation rather than by **file**,
**concepts** made one such **unit**, each with its transitions as its root's **methods**.

## Why

A source laid out its own way must be searched before it is changed,
and a loose file belongs to no layer the import rules see, so they pass it unchecked.
An entry published from inside a layer hides from its reader and from the import rules
that other packages depend on it, so a change made for the package alone breaks them.
A library that wraps itself in a `libs/` of its own promises a program around it that is not there,
and one whose top mixes folder modules with role folders is read by two rules at one depth,
so its reader cannot tell a part of the library from a kind of file.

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

```text title="Avoid"
manifest: ./modules/pages → src/integrations/bundler/modules/pages/<surface>
src/                         a program whose plugin serves modules from memory
├── integrations/bundler/
│   ├── modules/
│   │   └── pages/
│   │       ├── pages.types
│   │       └── <surface>
│   └── plugin.main
└── root/
```

```text title="Prefer"
manifest: ./modules/pages → src/exports/pages/<surface>
src/                         a program whose plugin serves modules from memory
├── exports/
│   └── pages/               declarations of the module served as pages
│       ├── pages.types
│       └── <surface>
├── integrations/bundler/
│   └── plugin.main
└── root/
```

```text title="Avoid"
src/                         a library that knows no product
├── libs/
│   └── retries/
│       ├── utils/
│       └── <surface>
└── <surface>
```

```text title="Avoid"
src/                         a library that knows no product
├── retries/
│   └── <surface>
├── utils/
└── <surface>
```

```text title="Prefer"
src/                         a library that knows no product
├── retries/
│   ├── utils/
│   └── <surface>
├── shared/
│   ├── types/
│   └── <surface>
└── <surface>
```
