---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: framework}
with: []
tightens: null
---

No host **framework** a **distributed package** integrates into is a required **dependency** of the **package**. It is declared as an optional peer where the ecosystem has peer **dependencies**, otherwise as a **dependency** installed only with the integration that needs it.

## Why

A framework the package requires makes every consumer install a framework only some of them use.

## Examples

```text title="Avoid"
manifest of price-kit
  dependencies
    ui-framework   >=18.0.0
```

```text title="Prefer"
manifest of price-kit
  peer dependencies
    ui-framework   >=18.0.0, optional
```
