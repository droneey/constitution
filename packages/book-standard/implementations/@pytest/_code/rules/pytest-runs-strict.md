---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every pytest **run** is strict. A warning, and an unknown marker or option, each fail the **run**: `[tool.pytest]` sets `strict = true` and `filterwarnings = ["error"]`.

## Why

A warning nobody fails on is read by nobody, and a misspelt marker or option otherwise changes nothing without a word.

## Examples

```toml title="Avoid"
[tool.pytest]
addopts = ["--import-mode=importlib"]
```

```toml title="Prefer"
[tool.pytest]
strict = true
filterwarnings = ["error"]
addopts = ["--import-mode=importlib"]
```
