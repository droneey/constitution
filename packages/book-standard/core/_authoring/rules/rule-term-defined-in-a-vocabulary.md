---
level: must
fact-type: term-defined-in-artefact
about: {role: term, concept: term}
with: []
tightens: null
---

Every **term** that two or more **rules**, a definition or another **chapter** use is a **concept** of a `vocabulary.yaml`, never defined inside a **rule**.

## Why

A term defined inside one rule is missed by the reader of every other rule that uses it, and is soon defined again, differently.

## Examples

```md title="Avoid"
<!-- core/_code/rules/case-builds-through-a-fixture.md -->
Every **case** builds its values through a fixture, a function that builds a valid value of a type for a spec.

<!-- core/_code/rules/fixture-takes-the-values-a-case-sets.md -->
Every fixture takes the values a **case** sets as overrides.
```

```md title="Prefer"
<!-- core/_code/vocabulary.yaml -->
- id: fixture
  definition: A **fixture** builds a valid **value** of a **type** for a **spec**.

<!-- core/_code/rules/case-builds-through-a-fixture.md -->
Every **case** builds its values through a **fixture**.

<!-- core/_code/rules/fixture-takes-the-values-a-case-sets.md -->
Every **fixture** takes the values a **case** sets as overrides.
```
