---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Every **distributed package**'s **runtime floor** lies in the oldest **release line** its runtime's maintainers still support, or a later one.

## Why

A floor below what the runtime's maintainers support holds back every dependency the package shares with its consumers, and keeps it running where no security fix arrives.

## Examples

```text title="Avoid"
runtime lines still supported   22, 24, 26
manifest of price-kit
  runtime     >=16.0.0
```

```text title="Prefer"
runtime lines still supported   22, 24, 26
manifest of price-kit
  runtime     >=22.0.0
```
