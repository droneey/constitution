---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: runner-task}
with: []
tightens: null
---

Every **runner task** that is only part of another, or a helper of one, is named outside every prefix.

## Why

A part or a helper named under a prefix is run by its group as well as by the task it serves, so it runs twice, or on its own by accident.

It builds on `one-check-runs-every-tool`.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:routes-generate": "tsr generate",
    "check:types": "bun run check:routes-generate && tsc --noEmit"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check": "bun run --sequential 'check:*'",
    "check:types": "bun run routes-generate && tsc --noEmit",
    "routes-generate": "tsr generate"
  }
}
```
