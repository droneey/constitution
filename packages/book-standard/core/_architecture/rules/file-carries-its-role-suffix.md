---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** of **production code** that holds a **member** of a role a **role suffix** marks carries that suffix, whatever its **folder**. Every **spec** keeps the **role suffix** of the **file** it proves, before its own. Exempt: from the first sentence, a **surface**, an **entry file**, a **name** a **tool** fixes, a **unit** named after its own **folder**, a **set**'s **member** whose role has no suffix, the **file** that registers an **open set**'s **members**, and a **binding unit** where no **platform**'s or **framework**'s **chapter** names a suffix.

## Why

A file or a spec without its role's suffix hides that role until it is opened and is not found beside the role it proves, and the tool that checks roles, or pairs specs with their files, by suffix passes it unchecked.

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
