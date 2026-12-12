---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every **dependency** whose **registry** publishes provenance or signatures is installed only
once they verify.

## Why

A hijacked release is published from somewhere else than its project's own build,
and its provenance does not verify.

## Examples

```text title="Avoid"
$ install pretty-dates@3.2.0
added pretty-dates 3.2.0
```

```text title="Prefer"
$ install pretty-dates@3.2.0
provenance verified: built from its
  repository by its own pipeline
added pretty-dates 3.2.0
```
