---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: file}
with: []
tightens: null
---

Every **file** several **packages** need lives once, in one **package**, from which every other **package** takes it. No copy of it is kept in another **package**.

## Why

A copy becomes a second original that drifts from the one reviewed, and a fix made to one never reaches the other — a single source of truth.

## Examples

```text title="Avoid"
apps/
├── shop-web/src/order.schema.json
└── shop-api/src/order.schema.json    a copy
```

```text title="Prefer"
apps/
├── shop-web/       imports @shop/contracts/order
└── shop-api/       imports @shop/contracts/order
packages/
└── contracts/src/order.schema.json
```
