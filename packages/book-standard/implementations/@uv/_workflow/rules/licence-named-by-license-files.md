---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: distributed-package-ships-its-licence
---

Every **distributed package** in Python names its **licence** **file** in `license-files` under `[project]`.

## Why

`uv_build` ships the licence only when `license-files` names it, so a package without the entry reaches its users with no licence beside it.

## Examples

```toml title="Avoid"
[project]
name = "shop-client"
license = "MIT"
```

```toml title="Prefer"
[project]
name = "shop-client"
license = "MIT"
license-files = ["LICENSE"]
```
