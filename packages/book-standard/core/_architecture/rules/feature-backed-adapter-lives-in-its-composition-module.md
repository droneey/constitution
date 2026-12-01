---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: feature-backed-adapter
with: []
tightens: null
---

Every **adapter through another feature** lives in the **composition module** that joins the **feature** whose **port** it answers and the **feature** it answers through.

## Why

An adapter through another feature speaks both features' languages, so kept in either feature it makes that feature import the other, and kept in an outside system's adapter module it hides a translation between two features where no reader of their combination looks — an anti-corruption layer.

## Examples

```text title="Avoid"
root/adapters/
└── customer-standing.adapter       imports features/orders and features/customers
```

```text title="Prefer"
composition/ordering/infrastructure/
└── customers/
    └── customer-standing.adapter       imports features/orders and features/customers
```
