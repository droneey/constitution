---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: []
tightens: null
---

Every **distributed package** ships its **licence** **file**.

## Why

A package is used apart from its repository, and without the licence beside it nobody can lawfully use it.

## Examples

```text title="Avoid"
packed price-kit 2.1.0
├── dist/
└── README.md
```

```text title="Prefer"
packed price-kit 2.1.0
├── dist/
├── LICENSE
└── README.md
```
