---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: runner-task}
with: []
tightens: null
---

Every **check**, test or fix **runner task** that runs on its own is named by its **action** first, as `check:<what>`, `test:<what>` or `fix:<what>`.

## Why

A task named otherwise, such as `lint-all`, falls under no prefix, so the group task of its action never runs it.

It builds on `one-check-runs-every-tool`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "lint": "biome ci .",
    "types:check": "tsc --noEmit",
    "lint-fix": "biome check --write ."
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:lint": "biome check --formatter-enabled=false --error-on-warnings",
    "check:types": "tsc --noEmit",
    "fix:lint": "biome check --write ."
  }
}
```
