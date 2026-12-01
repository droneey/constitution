---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: port-owner
with: []
tightens: null
---

Every **port owner** has one **adapter module** per **outside system**, beside it. That **adapter module** holds an **adapter** for each of its owner's **ports** that its system serves and the **schema**, **mapping** and **failures** they share, and every **edge worker** lives in the **adapter module** of the system it serves.

## Why

An outside system's knowledge, its client, its errors and its wire shapes, spread over several adapter modules is fixed in each when the system changes, and the copies drift.

## Examples

```text title="Avoid"
orders/infrastructure/
├── find-order-database/
├── list-orders-database/
├── save-order-database/
└── charge-payment-provider/
```

```text title="Prefer"
orders/infrastructure/
├── database/
│   ├── dtos/
│   ├── order-queries.adapter
│   ├── order-repository.adapter
│   └── <surface>
└── payment-provider/
    ├── dtos/
    ├── payment.adapter
    └── <surface>
```
