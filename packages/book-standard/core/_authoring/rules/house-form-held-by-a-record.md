---
level: must
fact-type: term-defined-in-artefact
about: {role: term, concept: term}
with: []
tightens: null
---

Every house form of a **term**, such as a **folder**'s or a **file**'s **name**, a suffix or the **word** of a kind of **name**, is held by a **record**, a **rule parameter** where a **rule** demands it and otherwise a **marker**'s pattern, wherever the **term**'s meaning is defined.

## Why

A form held outside the records is not found where a chapter or the project sets the term's form, so the old form stays in force beside the new one.

## Examples

```md title="Avoid"
<!-- core/_code/rules/spec-sits-beside-its-unit.md -->
Every unit **spec** sits in `__tests__/` beside the **unit** it proves.
```

```md title="Prefer"
<!-- core/_code/vocabulary.yaml -->
parameters:
- {id: colocated-spec-folder-name, type: text, default: __tests__, tighten: null}

<!-- core/_code/rules/spec-sits-beside-its-unit.md -->
Every unit **spec** sits in ${parameter.colocated-spec-folder-name}/ beside the **unit** it proves.
```
