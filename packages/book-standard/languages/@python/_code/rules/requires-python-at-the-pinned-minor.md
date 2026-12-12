---
level: must
fact-type: artefact-pinned-to-release
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every Python **package** published to no **registry** floors `requires-python` at the minor the
**repository** pins, and a public one at the oldest minor released in the last three years.
A distributed **package** declares each **dependency** with a `>=` floor
and ships the PEP 561 marker file beside its `__init__.py`.
Every **tool** from a **registry** is declared in the `dev` group of `[dependency-groups]`,
never among the **package**'s **dependencies** or optional **dependencies**.
Exempt: from the third sentence, the build backend.

## Why

A floor below what is tested claims a support nobody checks, a pin locks consumers out,
a missing `py.typed` hides the annotations,
and a tool among a package's dependencies ships to its consumers — SPEC 0, PEP 561 and PEP 735.

## Examples

```toml title="Avoid"
[project]
name = "orders"
version = "0.1.0"
requires-python = ">=3.10"  # .python-version pins 3.14
```

```toml title="Prefer"
[project]
name = "orders"
version = "0.1.0"
requires-python = ">=3.14"
```

```toml title="Avoid"
[project]
name = "orders"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = ["httpx>=0.28"]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff"]
```

```toml title="Prefer"
[project]
name = "orders"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = ["httpx>=0.28"]

[dependency-groups]
dev = ["pyright>=1.1.407", "pytest>=8.4.2", "ruff>=0.14.3"]
```
