---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: package}
with: []
tightens: null
---

Every **package** the project publishes to no **registry** floors its `requires-python`, in `[project]`, at the minor of the **interpreter** the **repository** pins, such as `>=3.14`.

## Why

The floor is the language the code is written for, and a lower one withholds features the pinned interpreter offers while claiming a support nobody tests.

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
