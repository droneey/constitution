---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** is a **folder module** of its own.
It holds its **files** and its sub-components,
these in its own `${parameter.presentational-component}/`.

## Why

A component spread over shared folders is changed in several places,
and internals reachable past a surface become what its callers depend on — information hiding.

It builds on `module-has-the-one-form`.

## Examples

```text title="Avoid"
features/orders/presentation/components/
├── __tests__/
│   └── orders-table.test
├── orders-table
└── orders-table-row
```

```text title="Prefer"
features/orders/presentation/components/
└── orders-table/
    ├── __tests__/
    │   └── orders-table.test
    ├── components/
    │   └── orders-table-row/
    │       ├── orders-table-row
    │       └── <surface>
    ├── orders-table
    └── <surface>
```
