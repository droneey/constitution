---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: package}
with: []
tightens: null
---

Every Python **package** builds with uv's own backend. Its `[build-system]` requires `uv_build` and names it as its `build-backend`. Exempt: a **package** with an extension **module**, which builds with a backend that compiles it.

## Why

What a package ships is set in `uv_build`'s settings, `[tool.uv.build-backend]`, which another backend ignores, so a package it builds ships the files those settings leave out.

## Examples

```toml title="Avoid"
[build-system]
requires = ["hatchling==1.27.0"]
build-backend = "hatchling.build"
```

```toml title="Prefer"
[build-system]
requires = ["uv_build>=0.13,<0.14"]
build-backend = "uv_build"
```
