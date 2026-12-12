---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: group-task
with: []
tightens: null
---

Every **group task** runs every **runner task** of its prefix, never a list kept by hand.
Every **check**, test or fix **runner task** that runs on its own is named by its **action** first,
as `check:<what>`, `test:<what>` or `fix:<what>`.
A prefix's **runner tasks** run in the order of their **names**.
The **runner tasks** of the **specs**' prefix run at once.
A **runner task** that is only a part or a helper of another is named outside every prefix.
Exempt: from the third sentence, the **runner tasks** of a prefix that run at once,
which keep no order.

## Why

A list kept by hand misses the next task added under its prefix, and a task named otherwise,
such as `lint-all`, falls under no prefix,
so either way the group task of its action never runs it — the open–closed principle.
It builds on `one-check-runs-every-tool`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check": "bun run types:check && bun run lint",
    "lint": "biome check --formatter-enabled=false --error-on-warnings",
    "types:check": "tsc --noEmit",
    "lint-fix": "biome check --write ."
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:lint": "biome check --formatter-enabled=false --error-on-warnings",
    "check:types": "tsc --noEmit",
    "fix:lint": "biome check --write ."
  }
}
```
