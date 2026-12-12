---
level: should
fact-type: term-defined-in-artefact
about:
  role: term
  concept: term
with: []
tightens: null
---

Every **term** only one **rule** needs stays in that **rule**'s own plain words
and gets no **concept** in a vocabulary.
Exempt: a **term** that names the **concept** its **rule** is about.

## Why

A vocabulary that also holds what one rule alone needs buries the shared terms among definitions no
other rule reads.

## Examples

```md title="Avoid"
<!-- core/_code/vocabulary.yaml -->
- id: stale-read
  definition: A **stale read** is a **read** older than its **source**'s last change.

<!-- core/_code/rules/stale-read-refreshed-before-a-decision.md -->
Every **stale read** is refreshed before a **decision** rests on it.
```

```md title="Prefer"
<!-- core/_code/rules/stale-read-refreshed-before-a-decision.md -->
Every **read** older than its **source**'s last change is refreshed before a **decision** rests on it.
```
