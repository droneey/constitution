---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: run}
with: []
tightens: null
---

No **run** of Stryker is incremental. `incremental` stays at Stryker's default, off.

## Why

With no spec reported per mutant, a result cached from an earlier run can hide a survivor the change made.

## Examples

```json title="Avoid"
{
  "testRunner": "command",
  "incremental": true,
  "incrementalFile": ".stryker-tmp/incremental.json"
}
```

```json title="Prefer"
{
  "testRunner": "command"
}
```
