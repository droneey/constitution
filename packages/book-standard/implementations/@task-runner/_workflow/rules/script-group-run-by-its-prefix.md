---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: group-task}
with: [bun]
tightens: task-group-run-by-its-prefix
---

Every **group task** runs the **runner tasks** of its prefix through Bun's own **pattern** on the prefix: those of `check:` and `fix:` one after another, as `bun run --sequential 'check:*'`, and those of `test:` at once, as `bun run --parallel 'test:*'`.

## Why

A group written as a list of its own misses the script added after it, and specs that share nothing wait for each other when run in turn; a pattern that matches nothing fails the call.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check": "bun run check:types && bun run check:lint",
    "test": "bun run test:unit && bun run test:integration"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check": "bun run --sequential 'check:*' test",
    "test": "bun run --parallel 'test:*'"
  }
}
```
