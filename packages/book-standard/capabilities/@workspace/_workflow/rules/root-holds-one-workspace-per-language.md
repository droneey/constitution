---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Each **language**'s **packages** form one **language workspace** declared at the **repository**'s root. That root holds no **code** but those declarations and its **tools**' **configuration**. Every **dependency** has one version, or one shared range, across the **manifests**, which the **lockfile** resolves once. Every **package** nobody outside installs, the root's **manifest** included, carries its **registry**'s **mark** that refuses publication. Exempt: from the one version, the range a **package** others install declares for a **dependency** its consumer chooses.

## Why

A nested workspace is ignored or refused, two versions of one dependency behave differently in two packages, and an unmarked package is published by mistake — the monorepo workspace conventions of each package manager.

## Examples

```text title="Avoid"
./manifest                 workspace: apps/*
apps/shop-api/manifest     workspace: packages/*
```

```text title="Prefer"
./manifest                 workspace: apps/*, packages/*
apps/shop-api/manifest     no workspace
```
