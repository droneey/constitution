---
level: should
fact-type: value-written-in-format
about: {role: value, concept: toml-table}
with: []
tightens: null
---

Every **table** whose line, written inline with its key, would be longer than ${parameter.max-line-width} columns is a section, `[table]`, never inline.

## Why

A section holds one key to a line, so a diff shows the one key that changed, while a long inline table is one line that every change rewrites.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.ruff]
lint = { select = ["E", "F", "I", "UP", "B", "S", "SIM", "RUF"], per-file-ignores = { "tests/**" = ["S101"] } }
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "S", "SIM", "RUF"]

[tool.ruff.lint.per-file-ignores]
"tests/**" = ["S101"]
```
