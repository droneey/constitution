---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referent, concept: lint-rule}
with: []
tightens: linter-rules-turned-on-by-name
---

Every preview **lint rule** is selected only by its exact code, with `explicit-preview-rules = true`, never through a family.

## Why

A family in preview grows with each release, so an update turns on rules nobody read and fails the check on them; a code names one rule someone read.

## Examples

```toml title="Avoid"
[tool.ruff.lint]
preview = true
select = ["E", "F", "PL", "RUF"]
```

```toml title="Prefer"
[tool.ruff.lint]
preview = true
explicit-preview-rules = true
select = ["E", "F", "PL", "RUF", "PLW0108"]
```
