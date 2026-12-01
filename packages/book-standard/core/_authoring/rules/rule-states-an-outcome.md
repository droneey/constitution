---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: rule
with: []
tightens: null
---

Every **rule** states the **checkable outcome** it asks for and asks for no means that reaches it, other than a means other **code** relies on and the named forms its **checkable outcome** can take.

## Why

A means written into a rule binds every project to one technique and outlives the reason it was chosen, while the outcome it served goes unchecked — specify the what, not the how.

## Examples

```md title="Avoid"
<!-- core/_code/rules/resource-released-on-every-path.md -->
Every **function** that opens a **file** wraps its body in try and
finally, and closes the **file** in the finally.
```

```md title="Prefer"
<!-- core/_code/rules/resource-released-on-every-path.md -->
Every **resource** the **code** acquires is released on every way out,
a **failure**'s included.
```
