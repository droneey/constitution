---
level: should
fact-type: term-defined-in-artefact
about:
  role: term
  concept: business-term
with: []
tightens: null
---

Every **term of the business** a **change** introduces enters the **glossary** of `PROJECT.md` in
that same **change**.

## Why

A term missing from the glossary falsifies no document, so no other rule brings it in,
and the next name for the same thing is chosen anew and differs.

## Examples

```text title="Avoid"
feat: Hold an order line back until its stock arrives

M orders/domain/backorder.entity
M orders/application/place-order.use-case
```

```text title="Prefer"
feat: Hold an order line back until its stock arrives

M orders/domain/backorder.entity
M orders/application/place-order.use-case
M PROJECT.md
  + Backorder: an order line accepted while its
    product is out of stock, shipped once it arrives.
```
