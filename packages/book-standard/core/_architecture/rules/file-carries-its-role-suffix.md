---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **file** that holds a **member** of a role a **role suffix** marks carries that suffix, whatever its **folder**. Exempt: a **surface**, an **entry file**, a **name** a **tool** fixes, a **unit** named after its own **folder**, a **set**'s **member** whose role has no suffix, the **file** that registers an **open set**'s **members**, and a **binding unit** where no **platform**'s or **framework**'s **chapter** names a suffix.

## Why

A file without its suffix hides its role until it is opened, and the tool that checks roles by suffix passes it unchecked.

## Examples

```text title="Avoid"
orders/
├── domain/order/entities/
│   └── order
├── domain/order/errors/
│   └── order-already-paid
└── application/contracts/
    └── payment
```

```text title="Prefer"
orders/
├── domain/order/entities/
│   └── order.aggregate
├── domain/order/errors/
│   └── order-already-paid.error
└── application/contracts/
    └── payment.port
```
