---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package** the **repository** ships or runs for its **users**,
and nobody adds as a **dependency**, sits in the **apps folder**, `${parameter.deployed-unit}/`.
Every other sits in the **packages folder**, `${parameter.dependency-unit}/`.
Each **package** of a **group folder** is placed by its own deployment.
A **package** of `${parameter.deployed-unit}/` is one such as a site, a service,
a mobile or desktop app or a binary its **users** download;
a **package** of `${parameter.dependency-unit}/` is what the apps share, or a **library**,
a **tool** or a **configuration** others add as a **dependency**.

## Why

Packages mixed in one folder hide which the repository deploys and which others install,
so a reader treats a library as an app, or a deployed package as one others may depend on.

## Examples

```text title="Avoid"
packages/
├── shop-web/
├── shop-api/
└── money/
```

```text title="Prefer"
apps/
├── shop-web/
└── shop-api/
packages/
└── money/
```
