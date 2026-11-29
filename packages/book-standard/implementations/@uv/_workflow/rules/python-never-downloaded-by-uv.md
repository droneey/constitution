---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: interpreter}
with: []
tightens: null
---

uv runs a system **interpreter** and downloads none. `python-downloads = "never"` and `python-preference = "only-system"` are set under `[tool.uv]`.

## Why

Uv otherwise downloads an interpreter of its own, or takes one it manages, which the toolchain neither pinned nor verified.

## Examples

```toml title="Avoid"
[tool.uv]
python-preference = "managed"
```

```toml title="Prefer"
[tool.uv]
python-downloads = "never"
python-preference = "only-system"
```
