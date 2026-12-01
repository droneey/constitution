---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: entity
with: []
tightens: null
---

No **entity** lifts to the **kernel**. Every **feature** that needs another **feature**'s **entity** keeps a narrow view of its own, a **type** of its own or a reference by **identifier**, into which composition translates the other's.

## Why

One feature owns an entity's life, so an entity in the kernel lets every feature change what one feature owns, and its life follows no one feature's rules — shared kernel.

## Examples

```text title="Avoid"
src/kernel/
└── entities/
    └── customer.aggregate        used by orders, billing and support
```

```text title="Prefer"
src/features/customers/domain/customer/entities/
└── customer.aggregate
src/features/billing/domain/payer/value-objects/
└── payer.value-object            billing's view: customerId, billing address
src/features/support/domain/ticket/value-objects/
└── requester.value-object        support's view: customerId, display name
```
