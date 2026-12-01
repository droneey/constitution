---
level: must
fact-type: run-executes-artefact
about:
  role: run
  concept: run
with: []
tightens: null
---

Every mutmut **run** runs the specs the coverage **gate** counts, but never the **gate** itself. It lifts ${parameter.integration-spec} from `norecursedirs`, which keeps ${parameter.end-to-end-spec-folder}, and `addopts` holds no `--cov`. Every **spec** finds a **file** by searching up from `Path(__file__)`, never by a fixed `parents` depth. Text only a **person** reads is left out by `do_not_mutate_patterns` for the `logger` calls and `do_not_mutate` for message **modules**.

## Why

A mutant killed only by integration specs survives otherwise, a gate fails every mutant's partial run, mutmut's copy is one folder deeper, and wording mutants prove nothing — mutmut.

## Examples

```toml title="Avoid"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
addopts = [
  "--strict-markers",
  "--cov=src",
]
norecursedirs = [
  ".*",
  "integration",
  "e2e",
]

[tool.mutmut]
source_paths = [
  "src",
]
```

```toml title="Prefer"
#:schema https://json.schemastore.org/pyproject.json
# pyproject.toml
[tool.pytest.ini_options]
addopts = [
  "--strict-markers",
]
norecursedirs = [
  ".*",
  "integration",
  "e2e",
]

[tool.mutmut]
source_paths = [
  "src",
]
pytest_add_cli_args = [
  "-p",
  "no:randomly",
  "-o",
  "norecursedirs=.* e2e",
]
do_not_mutate = [
  "*_messages.py",
]
do_not_mutate_patterns = [
  '^\s*logger\.(debug|info|warning|error|exception|critical)\(',
]
```

```py title="Avoid"
_FIXTURES: Final = Path(__file__).parents[2] / "fixtures" / "invoices"
```

```py title="Prefer"
def _find_up(name: str) -> Path:
    for folder in Path(__file__).parents:
        if (folder / name).exists():
            return folder / name

    raise FileNotFoundError(name)


_FIXTURES: Final = _find_up("fixtures") / "invoices"
```
