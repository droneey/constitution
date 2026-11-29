---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: group-task}
with: []
tightens: null
---

Every **group task** runs every **runner task** of its prefix, never a list kept by hand. A prefix's **runner tasks** run in the order of their **names**. Exempt: the **runner tasks** of a prefix that run at once, which keep no order.

## Why

A list kept by hand misses the next task added under its prefix, which then never runs — the open–closed principle.

It builds on `one-check-runs-every-tool`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check": "bun run check:types && bun run check:lint",
    "check:format": "biome format",
    "check:lint": "biome check --formatter-enabled=false --error-on-warnings",
    "check:types": "tsc --noEmit"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:format": "biome format",
    "check:lint": "biome check --formatter-enabled=false --error-on-warnings",
    "check:types": "tsc --noEmit"
  }
}
```
