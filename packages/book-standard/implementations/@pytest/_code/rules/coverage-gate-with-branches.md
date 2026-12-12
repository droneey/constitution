---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: logic-under-coverage
with: []
tightens: logic-fully-covered
---

Every pytest setup gates branch coverage of the **logic under coverage** at 100 percent of
`${parameter.source-folder}/` (`branch = true`, `fail_under = 100`).
It leaves `${parameter.integration-spec}`
and `${parameter.end-to-end-spec-folder}` out of unit runs by `norecursedirs`, keeping `.*`,
and lifts them by `-o`, never by naming the folder.
It runs async specs on AnyIO with `anyio_mode = "auto"`, pytest-asyncio uninstalled.
Exempt: the **code** of a **generated file**,
of an **entry file** while it decides nothing and of **test code**,
and **code** a project leaves out by **name** or by a **mark**, each with its **reason**.

## Why

A line gate passes untaken branches, unit runs otherwise wait on engines,
and two async plugins fight over specs — coverage.py and pytest.

## Examples

```toml title="Avoid"
[tool.coverage.run]
source = [
  "src",
]

[tool.coverage.report]
fail_under = 90
```

```toml title="Prefer"
[tool.coverage.run]
source = [
  "src",
]
branch = true
omit = [
  "**/main.py",
  "**/__main__.py",
  "**/*_gen.py",
]

[tool.coverage.report]
fail_under = 100
```

```toml title="Avoid"
[tool.pytest]
testpaths = [
  "tests",
]
asyncio_mode = "auto"

[tasks.coverage]
run = "pytest --cov tests tests/integration"
```

```toml title="Prefer"
[tool.pytest]
testpaths = [
  "tests",
]
norecursedirs = [
  ".*",
  "integration",
  "e2e",
]
anyio_mode = "auto"

[tasks.coverage]
run = "pytest --cov -o 'norecursedirs=.* e2e'"
```
