---
level: must
fact-type: artefact-meets-its-demand
about:
  role: artefact
  concept: production-code
with: []
tightens: null
---

No function of **production code** takes more than `${parameter.max-parameters}` parameters.

## Why

A long list of parameters hides a missing type.

## Examples

```text
function total(order, tax) {}
```
