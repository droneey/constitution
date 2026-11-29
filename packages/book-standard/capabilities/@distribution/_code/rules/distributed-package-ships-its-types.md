---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Wherever the **package**'s **language** has a **type** checker, every **distributed package** ships the **types** of every entry a **consumer** imports **code** from. They lie where the **consumer**'s **type** checker finds them.

## Why

Without them a consumer's type checker reads every name of the package as unchecked, and a change of its signatures breaks the consumer at run time.

## Examples

```text title="Avoid"
packed price-kit 2.1.0
└── dist/
    └── index
```

```text title="Prefer"
manifest of price-kit
  entry    dist/index
  types    dist/index.types

packed price-kit 2.1.0
└── dist/
    ├── index
    └── index.types
```
