---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: consumer-owned-dependency}
with: []
tightens: null
---

Wherever the ecosystem has peer **dependencies**, every **consumer-owned dependency** of a **distributed package** is declared as a peer.

## Why

A consumer-owned dependency declared as an ordinary one installs a copy of its own beside the consumer's, so the package configures or plugs into a version the consumer never chose.

## Examples

```text title="Avoid"
manifest of shop-lint-config
  dependencies
    lint-tool   >=9.0.0
```

```text title="Prefer"
manifest of shop-lint-config
  peer dependencies
    lint-tool   >=9.0.0
```
