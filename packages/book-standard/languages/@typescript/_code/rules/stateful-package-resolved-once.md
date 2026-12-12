---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package** that holds **state**
or **types** across the **program** resolves to one version in the **lockfile**.
Such **packages** include a validation **library** and a user-interface **framework**.

## Why

Two copies of such a package split its state, and its types stop matching across the split.

## Examples

```text title="Avoid"
$ npm ls zod
shop@1.0.0
├── zod@4.1.5
└─┬ @shop/checkout-forms@2.0.0
  └── zod@3.25.76
```

```text title="Prefer"
$ npm ls zod
shop@1.0.0
├── zod@4.1.5
└─┬ @shop/checkout-forms@2.0.0
  └── zod@4.1.5 deduped
```
