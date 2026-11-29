---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every **mutant**'s **run** is pytest without the coverage **gate**. `addopts` holds no `--cov`, so the coverage **gate** runs only in its own **run**.

## Why

A mutant's run is pytest over the few specs that reach the mutant, which a gate over the whole of `src/` fails on its `fail_under`, so every mutant would count as killed whatever its specs find.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
addopts = ["--strict-markers", "--cov=src"]

[tool.coverage.run]
branch = true

[tool.coverage.report]
fail_under = 100
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
addopts = ["--strict-markers"]

[tool.coverage.run]
branch = true

[tool.coverage.report]
fail_under = 100
```
