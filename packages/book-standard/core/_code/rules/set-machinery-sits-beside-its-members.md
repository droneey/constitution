---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: contract
with: []
tightens: null
---

Every **open set**'s **contract**, the **file** that registers its **members** and the **code** that runs them sit beside its **members**' **folder**.

## Why

Machinery kept away from its members' folder is searched for by whoever adds a member, and a member added without it is never registered or run.

## Examples

```text title="Avoid"
exports/
├── formats/
│   ├── csv
│   └── pdf
shared/
└── export-format-registry
```

```text title="Prefer"
exports/
├── export-format.port
├── export-format-registry
└── formats/
    ├── csv
    └── pdf
```
