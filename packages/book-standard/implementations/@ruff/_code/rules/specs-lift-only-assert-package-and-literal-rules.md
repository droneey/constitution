---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referent
  concept: ruff-rule
with:
- pytest
tightens: null
---

The **specs** of a project that uses pytest lift only the **Ruff rules** on `assert`,
**import packages** and **literals**.
The project's `extend-per-file-ignores` lifts only `S101`,
`INP001` and `PLR2004` in `${parameter.separate-spec-folder}/**`: a **case** asserts with `assert`,
`${parameter.separate-spec-folder}/` is no **import package**,
and a **case**'s **literals** are its data.

## Why

A spec is code a reader must trust,
so a rule lifted for the specs beyond these lets into them the bugs it catches in the program.

## Examples

```toml title="Avoid"
[tool.ruff.lint.extend-per-file-ignores]
"tests/**" = ["S101", "INP001", "PLR2004", "ANN", "D", "ARG001"]
```

```toml title="Prefer"
[tool.ruff.lint.extend-per-file-ignores]
"tests/**" = ["S101", "INP001", "PLR2004"]
```
