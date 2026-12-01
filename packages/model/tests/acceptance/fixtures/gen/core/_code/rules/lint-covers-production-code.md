---
level: must
fact-type: artefact-meets-its-demand
about:
  role: artefact
  concept: production-code
with: []
tightens: null
---

The linter checks all **production code** and never a **generated file**, and holds each **test file** to relaxed limits.

## Why

A rule unchecked is a rule broken in time.

## Examples

```text
src/total.ts is linted
```
