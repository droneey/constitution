---
level: must
fact-type: code-offers-code
about: {role: offerer, concept: package}
with: []
tightens: null
---

Every **package** offers each of its parts as a **module** or a **published entry** of its own, never as a **package** apart. Such parts include its main logic and its wire **shapes**. Exempt: a part in another **language**, which is a **package** of its group, and the wire **shapes** **packages** of ${parameter.deployed-unit}/ exchange, which live in a **package** of ${parameter.dependency-unit}/ or are generated from the group's **shared package**.

## Why

A package split into several makes a consumer install and match the versions of several, and releases one package as many that drift apart, while the shapes two apps exchange can live in neither app, since no app imports another.

## Examples

```text title="Avoid"
packages/
├── money/
├── money-types/
└── money-format/
```

```text title="Prefer"
packages/
└── money/
    entries: money, money/types, money/format
```
