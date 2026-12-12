---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: spec
with: []
tightens: null
---

Every **unit**'s **specs** are found from the **unit**'s **path**:
they sit beside the **unit** in a **folder of specs beside the code** or,
while the **language**'s **test runner** expects one,
in a **folder of specs apart from the source** whose tree mirrors the **source**.
While the **test runner** expects that mirrored tree,
it holds no **spec** that drives the built **package**.

## Why

A spec placed apart from its unit's path is left behind when the unit moves,
and outlives it when the unit is deleted,
while a spec of the built package inside the tree that mirrors the source is read
as a spec of the unit at its path, and is moved or deleted with that unit.

## Examples

```text title="Avoid"
src/
├── features/orders/…/pay-order/
│   └── pay-order.use-case
└── specs/
    └── unit/
        └── payments.test
```

```text title="Prefer"
src/
└── features/orders/…/pay-order/
    ├── pay-order.use-case
    └── __tests__/
        └── pay-order.use-case.test
```

```text title="Avoid"
packages/invoices/tests/
├── invoices/
│   └── invoice-total.test           mirrors src/invoices/invoice-total
└── invoices/
    └── published-entries.test       drives the built package
```

```text title="Prefer"
packages/invoices/tests/
├── invoices/
│   └── invoice-total.test
└── built-package/
    └── published-entries.test
```
