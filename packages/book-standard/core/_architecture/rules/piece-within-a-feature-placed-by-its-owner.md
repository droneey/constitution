---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: piece}
with: []
tightens: null
---

Within a **feature**, every **piece** is placed by the **concept** that owns it. A **piece** one **concept** owns — its **identifier**, its **value objects** — stays with it however many **concepts** use it, and only what no **concept** owns goes to the **domain layer**'s ${parameter.piece}/.

## Why

A piece moved to the domain layer's `shared/` because a second concept uses it loses its owner, and the next reader cannot tell whose rules it follows or who may change it.

## Examples

```text title="Avoid"
features/orders/domain/
├── order/
│   └── entities/
│       └── order.aggregate
├── shipment/
│   └── entities/
│       └── shipment.aggregate        uses OrderId
└── shared/
    └── value-objects/
        └── order-id.value-object
```

```text title="Prefer"
features/orders/domain/
├── order/
│   ├── entities/
│   │   └── order.aggregate
│   └── value-objects/
│       └── order-id.value-object
└── shipment/
    └── entities/
        └── shipment.aggregate
```
