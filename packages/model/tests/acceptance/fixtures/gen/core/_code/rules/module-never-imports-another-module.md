---
level: must
fact-type: artefact-meets-its-demand
about:
  role: artefact
  concept: module
with: []
tightens: null
---

No **module** under `${parameter.module-folder}/` imports from another **module**.

## Why

Each module keeps its insides to itself, so it changes alone.

## Examples

```text
src/mods/cart/total.ts imports src/mods/cart/tax.ts
```
