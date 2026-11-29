---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every **run** of the **unit specs** collects no integration or **end-to-end spec**. `norecursedirs` leaves out the **folders** named ${parameter.integration-spec} and ${parameter.end-to-end-spec-folder}, and keeps pytest's `.*` for the hidden **folders** the **tools** **write**. Exempt: a **run** that needs the **integration specs**, such as the coverage **gate**'s or a **mutant**'s, and lifts ${parameter.integration-spec} from that list by `-o "norecursedirs=.* ${parameter.end-to-end-spec-folder}"`, not by naming the **folder**.

## Why

Pytest collects every folder under `tests/`, so without `norecursedirs` each run of the unit specs also runs the integration and end-to-end specs and waits on their engines; pytest drops a folder named on its command line beside its parent, so a run that needs the integration specs lifts it from the list.

## Examples

```toml title="Avoid"
[tool.pytest]
testpaths = ["tests"]
```

```toml title="Prefer"
[tool.pytest]
testpaths = ["tests"]
norecursedirs = [".*", "integration", "e2e"]
```

```toml title="Avoid"
[tasks.coverage]
run = "pytest --cov tests tests/integration"
```

```toml title="Prefer"
[tasks.coverage]
run = "pytest --cov -o 'norecursedirs=.* e2e'"
```
