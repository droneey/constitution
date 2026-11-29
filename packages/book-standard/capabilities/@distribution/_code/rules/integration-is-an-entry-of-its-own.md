---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Every **distributed package**'s integration into a host **framework** is an entry of its own, never part of the **package**'s main entry.

## Why

An integration in the package's main entry makes every consumer load a framework only some of them use.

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
