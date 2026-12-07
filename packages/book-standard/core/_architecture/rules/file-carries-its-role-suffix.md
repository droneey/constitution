---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** of **production code** that holds a **member** of a role a **role suffix** marks carries that suffix, whatever its **folder**. Every **spec** keeps the **role suffix** of the **file** it proves, before its own. Exempt: from the first sentence, a **file** whose **name** a **tool** or its place fixes, such as a **surface**, an **entry file**, the **file** that registers an **open set**'s **members** and the **file** of a **unit** named after its own **folder**.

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
