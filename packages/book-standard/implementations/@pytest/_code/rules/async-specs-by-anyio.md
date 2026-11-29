---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: spec}
with: []
tightens: null
---

Every async **spec** runs on AnyIO's **pytest plugin**. It runs with `anyio_mode = "auto"`, and pytest-asyncio is not installed.

## Why

One plugin runs every async spec in the task groups the program uses, and two plugins fight over the same specs.

## Examples

```toml title="Avoid"
[tool.pytest]
asyncio_mode = "auto"

[dependency-groups]
dev = ["pytest==9.0.1", "pytest-asyncio==1.2.0"]
```

```toml title="Prefer"
[tool.pytest]
anyio_mode = "auto"

[dependency-groups]
dev = ["anyio==4.11.0", "pytest==9.0.1"]
```
