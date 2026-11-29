---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: manifest}
with: []
tightens: null
---

Every **distributed package**'s **manifest** names the **repository** the **package** is built from.

## Why

Without it a consumer cannot find the source from the registry, and a version's provenance has no repository to be checked against.

## Examples

```text title="Avoid"
manifest of price-kit
  version     2.1.0
  licence     MIT
  homepage    https://price-kit.example
```

```text title="Prefer"
manifest of price-kit
  version     2.1.0
  licence     MIT
  homepage    https://price-kit.example
  repository  https://code.example/shop/price-kit
```
