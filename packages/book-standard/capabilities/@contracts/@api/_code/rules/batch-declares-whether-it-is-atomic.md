---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: batch-operation}
with: []
tightens: null
---

Every **batch operation** declares in its **API contract** whether it is atomic, succeeding or failing whole.

## Why

A caller that cannot tell an atomic batch from one that is not retries a failed atomic batch item by item, or takes a half-applied one for undone.

## Examples

```text title="Avoid"
operation cancelOrders
  input:   { orderIds: OrderId[] }
  answer:  { cancelled: OrderId[] }
```

```text title="Prefer"
operation cancelOrders
  atomic:  yes, every order is cancelled or none is
  input:   { orderIds: OrderId[] }
  answer:  { cancelled: OrderId[] }
```
