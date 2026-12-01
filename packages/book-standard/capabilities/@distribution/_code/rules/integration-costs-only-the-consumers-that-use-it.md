---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: distributed-package
with: []
tightens: null
---

Every **distributed package**'s integration into a host **framework** is loaded and installed only by the consumers that use it. It is an entry of its own, named after that **framework**, never part of the **package**'s main entry. That **framework** is no required **dependency** of the **package**. It is declared as an optional peer where the ecosystem has peer **dependencies**, otherwise as a **dependency** installed only with the integration that needs it.

## Why

An integration in the package's main entry makes every consumer load a framework only some of them use, and a framework the package requires makes every consumer install it.

## Examples

```text title="Avoid"
manifest of price-kit
  entries
    .               dist/index   prices, and the
                                 ui-framework widgets
```

```text title="Prefer"
manifest of price-kit
  entries
    .               dist/index
    ./ui-framework  dist/integrations/ui-framework/index
```
