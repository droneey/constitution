---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every **mutant**'s **run** collects the **specs** the coverage **gate** counts, the **integration specs** included. Its `pytest_add_cli_args` lifts ${parameter.integration-spec} from `norecursedirs`, which keeps ${parameter.end-to-end-spec-folder}.

## Why

`norecursedirs` without `integration` lets each mutant's run collect the integration specs, as the gate's run does, so a mutant only an integration spec kills is not left alive.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
norecursedirs = [".*", "integration", "e2e"]

[tool.mutmut]
source_paths = ["src"]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
norecursedirs = [".*", "integration", "e2e"]

[tool.mutmut]
source_paths = ["src"]
pytest_add_cli_args = ["-p", "no:randomly", "-o", "norecursedirs=.* e2e"]
```
