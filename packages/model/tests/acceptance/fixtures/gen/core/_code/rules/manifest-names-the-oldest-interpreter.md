---
level: must
fact-type: artefact-meets-its-demand
about:
  role: artefact
  concept: manifest
with: []
tightens: null
---

Every **manifest** names the oldest interpreter the package supports.

## Why

An installer then refuses an interpreter the code cannot run on.

## Examples

```text
requires-python = ">=3.12"
```
