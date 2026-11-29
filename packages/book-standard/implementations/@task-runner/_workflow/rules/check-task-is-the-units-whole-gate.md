---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: runner-task}
with: []
tightens: null
---

The **check** **runner task** is the **unit**'s whole gate. It runs its group, then the **specs**, then the mutation **gate**, each where the **unit** has it.

## Why

A gate split over several tasks is run in part, and a unit passes by the half someone remembered to run, with `constitution` or without it.

It builds on `one-check-runs-every-tool`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "mutate": "stryker run",
    "test": "bun test"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check": "bun run --sequential 'check:*' test mutate",
    "mutate": "stryker run",
    "test": "bun test"
  }
}
```
