---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **cross-language purpose** has a **package** per **language**, `<group>/<language>/`, in its **group folder**. Each of them sits in the **group folder** under ${parameter.deployed-unit}/ or under ${parameter.dependency-unit}/, as its own deployment places it.

## Why

A package that holds a second language's code cannot ship as one language's package, as a published package carries no file outside its folder, and packages of one purpose scattered through the tree hide that they serve it.

## Examples

```text title="Avoid"
packages/invoice-format/
├── manifest
├── src/format.ts
└── py/format.py       a second language in one package
```

```text title="Prefer"
packages/invoice-format/
├── typescript/
│   └── src/format.ts
└── python/
    └── src/format.py
```
