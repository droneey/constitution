---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: marker
with: []
tightens: null
---

Every **marker** carries at least one positive and one negative sample,
and finds every positive one and no negative one.
Exempt: a **marker** of an **event**, whose name the **tool** that raises it imposes.

## Why

A marker decides where its concept's rules are served and checked, so a pattern that finds nothing,
or finds what it should not, hides the rules where the concept occurs or serves them
where it does not, and no reader sees it until a breach slips through;
samples run on every build catch the day the pattern breaks.
An event's name is the tool's own, as an imposed file name is,
so a sample of it would only repeat it.

## Examples

```yaml title="Avoid"
- id: rule.path
  concept: rule
  glob: # placeholders read as folder names: finds no real path
  - '**/rules/<id>.md'
  pos:
  - core/_code/rules/fact-has-one-source.md
  neg:
  - book.yaml
```

```yaml title="Prefer"
- id: book.path
  concept: book
  glob:
  - '**/book.yaml'
  pos:
  - book.yaml
  - packages/book-acme/book.yaml
  neg:
  - packages/book-acme/core/vocabulary.yaml
```
