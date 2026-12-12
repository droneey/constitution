---
level: must
fact-type: code-lies-in-code
about:
  role: whole
  concept: domain-model
with: []
tightens: null
---

Every **composition module**'s **domain model** holds only rules
that span the **features** it composes, belonging to no one of their languages,
and its **sagas**' **state** with the rules of its own transitions.

## Why

A rule of one feature kept in composition is skipped by that feature's own use cases,
and grows a second model of the feature beside its own.
A composition module may have no domain model at all.

## Examples

```text title="Avoid"
src/composition/checkout/domain/
├── checkout-saga/
└── order/
    └── services/
        └── order-cancellation.service    a rule of orders alone
```

```text title="Prefer"
src/composition/checkout/domain/
└── checkout-saga/
src/features/orders/domain/order/
└── transitions/
    └── order.transitions                 cancel lives here
```
