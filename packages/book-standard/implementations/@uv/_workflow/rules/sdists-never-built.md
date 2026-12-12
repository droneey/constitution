---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: install-scripts-run-only-for-listed-dependencies
---

uv builds no **dependency** from **source**.
`no-build = true` under `[tool.uv]` makes it install every **dependency** from a wheel.
Exempt: a **uv workspace member**, which uv builds.

## Why

Building a source distribution runs its build code with the developer's rights
before anyone has read it, while a wheel is only unpacked.

## Examples

```toml title="Avoid"
[tool.uv]
exclude-newer = "3 days"
```

```toml title="Prefer"
[tool.uv]
exclude-newer = "3 days"
no-build = true
```
