---
level: should
fact-type: package-manager-installs-package
about: {role: package, concept: package}
with: [workspace]
tightens: own-package-resolved-from-the-working-tree
---

Every Python **package** that depends on another **uv workspace member** names it in `[tool.uv.sources]` with `{ workspace = true }`.

## Why

A package named without `{ workspace = true }` is installed from the registry instead of the working tree, so a change to it is not tested by its users before it is published.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
dependencies = ["shop-billing"]

[tool.uv.sources]
shop-billing = { path = "../../packages/billing/python", editable = true }
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
dependencies = ["shop-billing"]

[tool.uv.sources]
shop-billing = { workspace = true }
```
