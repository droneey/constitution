---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: rule-parameter
with: []
tightens: null
---

No **rule parameter**'s default, nor any value a **chapter** sets for it,
refers to another **rule parameter** by a **parameter reference**.

## Why

A value built from another parameter takes one chapter's value at one place
and another's at the next, so the form it gives depends on the order the values are read in,
and a chapter that sets one of them changes the other unseen;
a composite form put together where it is used, in a statement or a pattern,
shows each part it takes.

## Examples

```yaml title="Avoid"
# core/_architecture/vocabulary.yaml
- id: root-module-file
  type: text
  default: '${parameter.composition-root}root.module.ts'
  tighten: null
```

```yaml title="Prefer"
# implementations/@nestjs/markers.yaml
- id: root-module.path
  pattern: '**/${parameter.composition-root}root.module.ts'
```
