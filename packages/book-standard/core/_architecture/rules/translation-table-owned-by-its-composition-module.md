---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: translation-table
with: []
tightens: null
---

Every **translation table** a **composition module** translates through lies in that **composition module**, never in a **feature**.

## Why

A translation kept in one of the features makes it know the other.

## Examples

```text title="Avoid"
src/features/orders/domain/order/constants/
└── tracking-status-by-shipment-status.constants
src/composition/order-tracking/infrastructure/shipping/
└── tracking.adapter
```

```text title="Prefer"
src/composition/order-tracking/infrastructure/shipping/
├── tracking.adapter
└── tracking-status-by-shipment-status.constants
```
