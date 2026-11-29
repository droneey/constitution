---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: package}
with: [workspace]
tightens: package-nobody-installs-marked-unpublishable
---

Every **uv workspace member** nobody outside the **repository** installs lists `Private :: Do Not Upload` among the `classifiers` of its `[project]`.

## Why

The Python Package Index refuses an upload whose classifiers include one that opens with `Private ::`, so a publish run over the whole repository cannot release by mistake a member nobody outside installs.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
name = "shop-api"
version = "0.0.0"
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# apps/api/pyproject.toml
[project]
name = "shop-api"
version = "0.0.0"
classifiers = ["Private :: Do Not Upload"]
```
