---
level: must
fact-type: term-defined-in-artefact
about:
  role: term
  concept: term
with: []
tightens: null
---

No **term** names two **concepts** that the **reach** of one **rule** holds.

## Why

A rule whose reach holds two concepts of one word is read by each reader with the concept they know, and its bold word resolves to one of them by chance — the ubiquitous language.

## Examples

```yaml title="Avoid"
# core/_authoring/vocabulary.yaml, beside core's parameter of a function's signature
- id: rule-parameter
  preferred: parameter
```

```yaml title="Prefer"
# core/_authoring/vocabulary.yaml
- id: rule-parameter
  preferred: rule parameter
```
