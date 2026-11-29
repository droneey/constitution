---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: lockfile}
with: []
tightens: null
---

`uv.lock` is the only **lockfile** of the **repository**'s Python. No `requirements.txt` and no other **tool**'s **lockfile** is kept.

## Why

Two package managers resolve differently, and a second lockfile is a second truth about what is installed — a single source of truth.

## Examples

```text title="Avoid"
apps/api/
├── pyproject.toml
├── requirements.txt
├── requirements-dev.txt
└── uv.lock
```

```text title="Prefer"
apps/api/
├── pyproject.toml
└── uv.lock
```
