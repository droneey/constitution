---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: rule-parameter
with: []
tightens: null
---

No two **rule parameters** that apply together give the same **word** or form.

## Why

Two parameters that give one word to two concepts make a name each of their rules reads as its own,
so a factory named by a hollow prefix breaks the rule on hollow names,
and no project can meet both — a word names one concept.

## Examples

```yaml title="Avoid"
# languages/@go/chapter.yaml, under core's hollow-prefixes [validate, try, safe, make]
sets:
  factory-word:
    value: make
    in:
    - go-file
```

```yaml title="Prefer"
# languages/@go/chapter.yaml
sets:
  factory-word:
    value: New
    in:
    - go-file
```
