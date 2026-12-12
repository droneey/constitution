---
level: must
fact-type: code-lies-in-artefact
about:
  role: container
  concept: spec-folder
with: []
tightens: null
---

Every **folder of specs** holds only **test code**.

## Why

Production code kept among the specs is held to the rules of test code by every tool
that finds tests by their folder.

## Examples

```text title="Avoid"
orders/__tests__/
├── cancel-order.use-case.test
├── orders.fixtures
└── order-mapping    production code the use case imports
```

```text title="Prefer"
orders/__tests__/
├── cancel-order.use-case.test
├── order-repository.fake
├── order-repository.suite
├── orders.fixtures
└── invoice.golden.xml
```
