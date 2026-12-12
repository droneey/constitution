---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: batch-operation
with: []
tightens: null
---

Every **batch operation** declares in its **API contract** whether it is atomic,
succeeding or failing whole.
One that is not atomic answers the outcome of each item, its result or its problem,
in the order of the **API request**.

## Why

A caller that cannot tell an atomic batch from one that is not,
or a half-applied batch's items apart, retries the wrong items — the bulk API guidelines
(Google AIP-233).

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
