---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: repository-history
with: []
tightens: null
---

No **repository history** others have fetched is rewritten or deleted.

## Why

A rewritten shared repository history breaks every copy built on it and can lose others' work.

## Examples

```text title="Avoid"
main:  a1  b2  c3  (fetched by the team)

$ rewrite main to drop c3
main:  a1  b2
```

```text title="Prefer"
main:  a1  b2  c3  (fetched by the team)

$ revert c3
main:  a1  b2  c3  d4 (reverts c3)
```
