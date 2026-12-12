---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: distributed-package
with: []
tightens: null
---

Every **distributed package** ships the **licence** of all **code** it carries.
It ships its own **licence** **file**.
Where it bundles **code** of others, it ships the **licence** notices of that **code**.

## Why

A package is used apart from its repository,
so without its licence beside it nobody can lawfully use it,
and most licences allow redistribution only with their notice,
so a bundle without it breaks the licence of every library inside.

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
