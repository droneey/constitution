---
level: must
fact-type: name-contains-word
about:
  role: name
  concept: slug
with: []
tightens: null
---

No **slug** holds a value that a **rule parameter** its **rule** names gives. Exempt: a value that is also a **word** of a **term**, the **rule parameter**'s own id or a standard's name.

## Why

A slug that holds a value turns false the day a chapter or the project sets another, while every override and preset key that names the rule carries the old value on — ids name the demand, never a value.

## Examples

```text title="Avoid"
core/_code/rules/function-takes-at-most-three-positional-parameters.md
```

```text title="Prefer"
core/_code/rules/positional-parameters-bounded.md
```
