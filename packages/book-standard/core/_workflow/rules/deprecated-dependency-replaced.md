---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every **dependency** deprecated as a whole is replaced by its successor, another **package** or the project's own **code**.

## Why

A deprecated package gets no more fixes, so its next vulnerability stays open.

## Examples

```text title="Avoid"
$ install
warn: http-request 2.88.2 is
  deprecated as a whole
```

```text title="Prefer"
manifest
- http-request  2.88.2
+ http-client   6.21.0
```
