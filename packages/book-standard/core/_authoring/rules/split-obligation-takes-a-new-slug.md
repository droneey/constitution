---
level: should
fact-type: artefact-has-name
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every part split off a **rule** as an **obligation** of its own becomes a **rule** under a new **slug**, with every qualifier that limits it, the old **slug** staying with the part that keeps the old **rule**'s meaning.

## Why

A split that moves the old slug to a new meaning breaks every override, setting and reference that named it, and a part split off without its qualifiers binds wider than the rule it came from.

## Examples

```md title="Avoid"
<!-- core/_code/rules/temporary-file-made-safely.md -->
Every temporary **file** is made exclusively.

<!-- core/_code/rules/temporary-file-named-unpredictably.md -->
Every temporary **file** is named unpredictably.
```

```md title="Prefer"
<!-- core/_code/rules/temporary-file-made-safely.md -->
Every temporary **file** is named unpredictably. Exempt: a **file** made
in a **folder** only its creator can open.

<!-- core/_code/rules/temporary-file-made-exclusively.md -->
Every temporary **file** is made exclusively. Exempt: a **file** made in
a **folder** only its creator can open.
```
