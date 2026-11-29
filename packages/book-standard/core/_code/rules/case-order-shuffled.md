---
level: should
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every **run** of a **spec**'s **cases** takes an order the **test runner** shuffles. Exempt: a **run** of the mutation **tool**.

## Why

A hidden dependence between cases stays hidden in a fixed order, and a run of the mutation tool orders the cases itself.

## Examples

```text title="Avoid"
test runner settings
  order: as declared
```

```text title="Prefer"
test runner settings
  order: random
```
