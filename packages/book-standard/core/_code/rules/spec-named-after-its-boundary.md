---
level: should
fact-type: artefact-named-after-artefact
about:
  role: named
  concept: spec
with: []
tightens: null
---

Every **spec** is named after the **boundary** it proves.
Exempt: a **helper's spec** of its own.

## Why

A spec named for anything else is not found by the reader of its boundary,
and outlives a boundary it no longer names.

## Examples

```text title="Avoid"
refund-order/
├── refund-order.use-case
└── __tests__/
    └── refund-helpers.test
```

```text title="Prefer"
refund-order/
├── refund-order.use-case
└── __tests__/
    └── refund-order.use-case.test
```
