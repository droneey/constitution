---
level: must
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: file}
with: []
tightens: null
---

Every **file** a **tool** reads as a **package**'s **settings** sits beside the **package**'s **manifest**.

## Why

A tool's file kept anywhere but beside the manifest is missed by the tool that looks it up there, or found only by a reader who knows where it went.

## Examples

```text title="Avoid"
packages/invoices/
├── manifest
└── config/
    └── lint settings
```

```text title="Prefer"
packages/invoices/
├── manifest
└── lint settings
```
