---
level: must
fact-type: artefact-carries-mark
about: {role: mark, concept: kind-mark}
with: []
tightens: null
---

Every **mark of a kind** the vocabulary names marks only **files** of that kind.

## Why

A mark on a file of another kind makes a reader and a tool take one kind for the other, so a tool runs or skips it as what it is not.

## Examples

```text title="Avoid"
orders/__tests__/
├── place-order.use-case.test
└── payment.fake.test        the fake itself, no cases
```

```text title="Prefer"
orders/__tests__/
├── place-order.use-case.test
└── payment.fake
```
