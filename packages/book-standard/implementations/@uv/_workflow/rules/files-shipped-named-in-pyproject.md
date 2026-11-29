---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: file}
with: [distribution]
tightens: distributed-package-ships-only-what-its-manifest-names
---

Every distributed Python **package** excludes in `pyproject.toml` each **file** of its **import package**'s **folder** that does not ship. `uv_build` packs that **folder** whole, so `source-exclude` under `[tool.uv.build-backend]` names each such **file**, and `source-include` adds a **file** from outside it.

## Why

`uv_build` puts every file of the import package's folder into the source distribution and the wheel alike, so a local configuration left there ships to every user.

## Examples

```toml title="Avoid"
[tool.uv.build-backend]
module-name = "shop_client"
```

```toml title="Prefer"
[tool.uv.build-backend]
module-name = "shop_client"
source-exclude = ["src/shop_client/_dev_server.py", "src/shop_client/fixtures/**"]
```
