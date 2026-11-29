---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: package}
with: [workspace]
tightens: null
---

The root `pyproject.toml` of a uv workspace has no `[project]` table, so the root is no **package**.

## Why

A root with a `[project]` table is a package uv locks, builds and can publish, with whatever the root holds, while a root without one has nothing a publish run can upload.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[project]
name = "shop"
version = "0.0.0"

[tool.uv.workspace]
members = ["packages/*/python", "apps/api"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.uv.workspace]
members = ["packages/*/python", "apps/api"]
```
