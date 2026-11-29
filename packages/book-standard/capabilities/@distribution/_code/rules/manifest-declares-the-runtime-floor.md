---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: manifest}
with: []
tightens: null
---

Every **distributed package**'s **manifest** declares its **runtime floor**.

## Why

A consumer on an older runtime then learns at install, by a failure or, where the package manager only warns by default, a warning, and not at run time on a feature the runtime lacks.

## Examples

```text title="Avoid"
manifest of price-kit
  version     2.1.0
  entry       dist/index
```

```text title="Prefer"
manifest of price-kit
  version     2.1.0
  entry       dist/index
  runtime     >=22.0.0
```
