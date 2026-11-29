---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: helper-spec}
with: []
tightens: null
---

Every **helper's spec** of its own is named after its **helper**.

## Why

A helper's spec named for anything else is not found by the reader of its helper, and outlives a helper it no longer names.

## Examples

```text title="Avoid"
place-order/
├── round-half-even.utils
└── __tests__/
    └── rounding-mutants.test
```

```text title="Prefer"
place-order/
├── round-half-even.utils
└── __tests__/
    └── round-half-even.utils.test
```
