---
level: should
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: dependency}
with: []
tightens: null
---

Every **dependency** a **consumer** installs with a **distributed package** is declared by the range of versions the **package** works with.

## Why

A dependency pinned to one version makes a consumer's package manager install a second copy beside the one its other packages share, and the two copies drift apart.

## Examples

```text title="Avoid"
manifest of price-kit
  dependencies
    date-kit   3.4.1
```

```text title="Prefer"
manifest of price-kit
  dependencies
    date-kit   >=3.4.1 <4
```
