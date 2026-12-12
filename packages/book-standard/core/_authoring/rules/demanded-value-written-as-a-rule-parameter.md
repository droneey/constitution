---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: statement
with: []
tightens: null
---

Every **statement** writes each value its **rule** demands that a technology or a project may choose
as a **rule parameter**, by its **parameter reference** in a code span, never as the value itself.

## Why

A value written into a statement is fixed for every project and technology the rule binds,
so a chapter that needs another value must loosen or restate the rule,
and the presets and markers that use the value copy it where it drifts from the statement;
written as a parameter, it lives once, a chapter sets it,
and a preset entry or a marker reads it by reference.
Outside a code span, two references in one paragraph read as a math span to a renderer
or a formatter that knows math, which neither shows nor wraps them as written.

## Examples

```md title="Avoid"
<!-- core/_code/rules/positional-parameters-bounded.md -->
Every **function** takes at most 3 positional **parameters**.
```

```md title="Prefer"
<!-- core/_code/rules/positional-parameters-bounded.md -->
Every **function** takes at most `${parameter.max-positional-parameters}` positional **parameters**.
```
