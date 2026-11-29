---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: package}
with: []
tightens: null
---

Each **language**'s **packages** form one **language workspace**, declared at the **repository**'s root. Its members are every **package** of that **language** in the **repository**, and no **package** declares a **language workspace** of its own.

## Why

A language workspace nested in a package is refused by one package manager and ignored by another, so its packages are never linked.

## Examples

```text title="Avoid"
./manifest                 workspace: apps/*
apps/shop-api/manifest     workspace: packages/*
```

```text title="Prefer"
./manifest                 workspace: apps/*, packages/*
apps/shop-api/manifest     no workspace
```
