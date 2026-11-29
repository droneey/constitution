---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: rest-api}
with: []
tightens: null
---

Every new major version of a **REST API** comes only with a breaking change.

## Why

Versions cut for changes that break nothing multiply what every caller must choose between.

## Examples

```text title="Avoid"
/v2   orders
/v3   orders, plus an optional "giftNote"
```

```text title="Prefer"
/v2   orders, plus an optional "giftNote"
/v3   orders, "total" split into "net" and "tax"
```
