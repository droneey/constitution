---
level: must
fact-type: test-code-proves-artefact
about: {role: proved, concept: logic-under-coverage}
with: []
tightens: logic-fully-covered
---

The coverage **gate** measures **branches** and fails below 100 percent of the lines and **branches** of ${parameter.source-folder}/, where the **logic under coverage** lies. `[tool.coverage.run]` sets `branch = true` and lists in `omit` the **code** a project leaves out, and `[tool.coverage.report]` sets `fail_under = 100`. Exempt: the **code** of a **generated file**, of an **entry file** while it decides nothing and of **test code**, and **code** a project leaves out of coverage explicitly, by **name** in the coverage **tool**'s **configuration** or by a **mark** in the **code**, each with its **reason**.

## Why

A branch no case takes is a behaviour nobody proved, though every line of it ran, so a gate on lines alone passes it.

## Examples

```toml title="Avoid"
[tool.coverage.run]
source = ["src"]

[tool.coverage.report]
fail_under = 90
```

```toml title="Prefer"
[tool.coverage.run]
source = ["src"]
branch = true
omit = ["**/main.py", "**/__main__.py", "**/*_gen.py"]

[tool.coverage.report]
fail_under = 100
```
