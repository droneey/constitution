---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: tool-pinned-exactly-by-the-repository
---

Every **tool** the project installs from a **registry** is pinned with `==` in the `dev` group of `[dependency-groups]` in `pyproject.toml`. Exempt: the build backend a **package**'s `[build-system]` requires.

## Why

A tool declared among the package's dependencies or extras is published with every package built from it and installed by its consumers, and one pinned by a range runs in another version on each machine, while a dependency group stays in the repository.

## Examples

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
dev = ["pyright==1.1.407", "pytest==8.4.2", "ruff==0.14.3"]
```
