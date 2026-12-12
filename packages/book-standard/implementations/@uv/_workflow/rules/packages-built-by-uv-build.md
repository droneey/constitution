---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: package
with: []
tightens: null
---

Every Python **package** of a uv workspace builds with `uv_build`.
It names each sibling in `[tool.uv.sources]` with `{ workspace = true }`,
and reads shared data from a namespace package (`module-root = ""`, `namespace = true`).
Any other entry of `[tool.uv.sources]` is a `{ path = "<a wheel inside the repository>" }`
or an `{ index = "<name>" }` of an index marked `explicit = true`.
`source-exclude` under `[tool.uv.build-backend]` names each **file** of the **import package**'s
**folder** that does not ship, and `source-include` each one from outside it that does.
`license-files` under `[project]` names its **licence** **file**.
The workspace root has no `[project]` table.
Exempt: from `uv_build`, a **package** with an extension **module**.

## Why

Another backend ignores `[tool.uv.build-backend]`,
a sibling without workspace source installs from the registry,
uv_build refuses paths outside the project, and a root project gets locked and published —
uv workspaces.
`uv_build` packs the import package's folder whole,
so a local configuration left there ships to every user,
and it ships the licence only when `license-files` names it.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
name = "shop-api"
dependencies = [
  "shop-billing",
]

[build-system]
requires = [
  "hatchling==1.27.0",
]
build-backend = "hatchling.build"

[tool.uv.sources]
shop-billing = { path = "../../packages/billing/python", editable = true }
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
name = "shop-api"
license-files = [
  "LICENSE",
]
dependencies = [
  "shop-billing",
]

[build-system]
requires = [
  "uv_build>=0.13,<0.14",
]
build-backend = "uv_build"

[tool.uv.build-backend]
source-exclude = [
  "shop_api/.env.local",
]

[tool.uv.sources]
shop-billing = { workspace = true }
```

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[project]
name = "shop"
version = "0.0.0"

[tool.uv.workspace]
members = [
  "packages/*/python",
  "apps/api",
]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.uv.workspace]
members = [
  "packages/*/python",
  "apps/api",
]
```
