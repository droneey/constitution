---
level: must
fact-type: occurrence-makes-artefact
about: {role: artefact, concept: editor-schema}
with: []
tightens: null
---

Every **editor schema** is generated from the **config schema**, never written by hand.

## Why

A schema written twice drifts, and editors then accept files the program rejects — a single source of truth.

## Examples

```text title="Avoid"
deploy-tool/
├── schema/
│   └── deploy.schema.json      written by hand
└── src/config/
    └── deploy-config.schema
```

```text title="Prefer"
deploy-tool/
├── schema/
│   └── deploy.schema.gen.json
├── scripts/
│   └── generate-editor-schema
└── src/config/
    └── deploy-config.schema
```
