---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every part split off a **rule**
as an **obligation** of its own becomes a **rule** under a new **slug**,
the old **slug** staying with the part that keeps the old **rule**'s meaning.

## Why

A split that moves the old slug to a new meaning breaks every override,
setting and reference that named it.

## Examples

```md title="Avoid"
<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is made exclusively.

<!-- core/_code/rules/temporary-file-named-by-a-random-suffix.md -->
Every temporary **file** is named unpredictably.
```

```md title="Prefer"
<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is named unpredictably.

<!-- core/_code/rules/temporary-file-made-exclusively.md -->
Every temporary **file** is made exclusively.
```
