---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: manifest}
with: []
tightens: null
---

Every **path** a **distributed package**'s **manifest** names resolves inside the **package** as it is packed for the **registry**. Such **paths** include an entry, its **types** and a command.

## Why

A path that exists only in the working tree passes every local check and breaks every consumer who installs the release.

## Examples

```text title="Avoid"
manifest of price-kit
  entry    src/index
  types    src/index.types
  files    dist/

packed price-kit 2.1.0
└── dist/
    ├── index
    └── index.types
```

```text title="Prefer"
manifest of price-kit
  entry    dist/index
  types    dist/index.types
  files    dist/

packed price-kit 2.1.0
└── dist/
    ├── index
    └── index.types
```
