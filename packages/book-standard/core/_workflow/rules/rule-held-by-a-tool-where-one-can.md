---
level: must
fact-type: artefact-holds-rule
about:
  role: rule
  concept: rule
with: []
tightens: null
---

Every **rule** a **tool** can hold is held by one, and prose carries what no **tool** can express. Exempt: a **rule** a **decision records** as one whose check would cost more to keep than the **review** it replaces.

## Why

A rule held only by prose is broken as soon as nobody reads it, and a tool never tires.

## Examples

```text title="Avoid"
docs/contributing.md

Keep each function under
40 lines.
```

```text title="Prefer"
lint settings
  max-function-lines: error, at most 40
```
