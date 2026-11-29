---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: integration-spec}
with: []
tightens: null
---

The coverage **gate**'s **run** collects the **integration specs** beside the **unit specs**.

## Why

The code over an engine counts only in the run that drives it on that engine.

## Examples

```toml title="Avoid"
[tasks.coverage]
run = "pytest --cov"
```

```toml title="Prefer"
[tasks.coverage]
run = "pytest --cov -o 'norecursedirs=.* e2e'"
```
