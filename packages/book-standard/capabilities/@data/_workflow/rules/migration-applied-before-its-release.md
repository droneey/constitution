---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: schema-migration}
with: []
tightens: null
---

Every **schema migration** of a **store** several instances share is applied before the **release of the program** that needs it starts.

## Why

A release that starts before its schema fails its first requests on columns or tables that are not there yet.

## Examples

```text title="Avoid"
deploy 1.5
  1  roll out 1.5 to every instance
  2  apply migrations 0011-0012
```

```text title="Prefer"
deploy 1.5
  1  apply migrations 0011-0012
  2  roll out 1.5 to every instance
```
