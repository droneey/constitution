---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: consumer-owned-dependency}
with: []
tightens: null
---

Every **consumer-owned dependency** of a **distributed package** is declared by a range from the lowest version the **package** supports, never pinned.

## Why

The consumer owns that dependency's version, and a package that pins its own splits the consumer's tooling in two.

## Examples

```text title="Avoid"
manifest of shop-lint-config
  peer dependencies
    lint-tool   9.4.0
```

```text title="Prefer"
manifest of shop-lint-config
  peer dependencies
    lint-tool   >=9.0.0
```
