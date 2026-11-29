---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Every **distributed package** is checked on every **release line** it supports. These are its floor's **release line** and each later line its runtime's maintainers still support, up to the newest stable one.

## Why

A package that claims a runtime it was never run on breaks its consumers there first.

## Examples

```text title="Avoid"
manifest of price-kit
  runtime     >=22.0.0
check runs on 26
```

```text title="Prefer"
manifest of price-kit
  runtime     >=22.0.0
check runs on 22, 24, 26
```
