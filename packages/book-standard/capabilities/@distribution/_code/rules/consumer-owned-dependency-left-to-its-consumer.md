---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: consumer-owned-dependency
with: []
tightens: null
---

Every **consumer-owned dependency** of a **distributed package** is the consumer's own copy, never one the **package** installs or bundles. Wherever the ecosystem has peer **dependencies**, it is declared as a peer. So is every **tool** a **package** configures for the **packages** that use it, and every **framework** it plugs into, though only the **repository**'s own **packages** use it. It is declared by a range from the lowest version the **package** supports, never pinned, and covers only the major versions it supports. No **distributed package** bundles one.

## Why

The consumer owns that dependency's version, and a copy the package brings, installed as an ordinary dependency, bundled or forced by a pinned version, runs beside the consumer's own, so the package configures or plugs into a version the consumer never chose, the two drift apart and the consumer's tooling splits in two — the peer dependency of the package managers.

## Examples

```text title="Avoid"
manifest of shop-lint-config
  dependencies
    lint-tool   >=9.0.0
```

```text title="Prefer"
manifest of shop-lint-config
  peer dependencies
    lint-tool   ^9.0.0 || ^10.0.0
```
