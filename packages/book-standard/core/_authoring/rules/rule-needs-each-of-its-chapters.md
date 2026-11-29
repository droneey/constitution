---
level: should
fact-type: rule-lies-in-artefact
about: {role: rule, concept: rule}
with: []
tightens: null
---

Every **rule** whose `with` names a **chapter** loses its meaning without any one of its **chapters**, its own and each its `with` names. One that keeps its meaning without one of them lies where that **chapter** is left out.

## Why

A rule one chapter alone gives meaning to is missed by every project that holds that chapter without the others, while a rule filed with a chapter it does not need binds only projects that hold that chapter too — derivative modules of feature-oriented software (Kästner, Apel and others, SPLC 2009).

## Examples

```text title="Avoid"
implementations/@tailwind/_code/rules/transition-all-never-used.md           with: [design-system]
```

```text title="Prefer"
implementations/@tailwind/_code/rules/transition-all-never-used.md           with: []
implementations/@tailwind/_code/rules/class-names-only-semantic-colors.md    with: [design-system]
```
