---
level: must
fact-type: package-manager-installs-package
about: {role: package, concept: package}
with: []
tightens: dependency-installed-only-from-a-registry
---

Every Python **dependency**, a **package**, comes only from an index or from the **repository**. It is named by its **name** and range alone, never by an **address**, `name @ <url>`, and `[tool.uv.sources]` gives it only `{ workspace = true }`, `{ path = "<a wheel inside the repository>" }` or `{ index = "<name>" }` of an index marked `explicit = true`.

## Why

A wheel named by its address installs with no release date for the cooldown to hold, and `no-build = true` refuses a source tree from a repository or a path, so a path names a wheel the repository holds.

## Examples

```toml title="Avoid"
[project]
dependencies = [
  "payments-client @ git+https://github.com/acme/payments-client@main",
]
```

```toml title="Prefer"
[project]
dependencies = ["payments-client>=2.4,<3"]

[tool.uv.sources]
payments-client = { index = "acme" }

[[tool.uv.index]]
name = "acme"
url = "https://pypi.acme.example/simple"
explicit = true
```
