---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: shared-data-unit}
with: [workspace]
tightens: null
---

Every group's **shared package** that a Python **package** reads is a namespace package. It sets `module-root = ""` and `namespace = true` under `[tool.uv.build-backend]`, with its data inside the **folder** of its **import package**'s **name**.

## Why

Uv_build 0.13 refuses a path outside the project, so the data reaches an installed package only as a package of its own; a namespace package needs no `__init__.py`, so the shared package holds no Python, and its wheel holds the folder of the data alone, whatever else its root holds.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# packages/billing/shared/pyproject.toml
[tool.uv.build-backend]
module-name = "billing_shared"
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# packages/billing/shared/pyproject.toml
[tool.uv.build-backend]
module-name = "billing_shared"
module-root = ""
namespace = true
```
