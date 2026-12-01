---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: chapter
with: []
tightens: null
---

Every **chapter** sets an ordered **rule parameter** only to a value stricter, in its `tighten` direction, than every value that already holds wherever its own value does; a list names only the items it adds or keeps.

## Why

Ordered values combine: the strictest of the default and of every value set where a rule is read holds. A value no stricter than one that already holds never holds anywhere, and a reader of the chapter takes it for the chapter's demand; a looser demand is an override, which names the rule and its reason. A list that repeats the items it combines with goes stale when they change. An unordered value, a word or a case, has no looser side, and the most specific chapter's holds.

## Examples

```yaml title="Avoid"
# languages/@python/chapter.yaml, under core's max-positional-parameters: 3, tighten: lower
sets:
  max-positional-parameters:
    value: 5
    in:
    - python-module
```

```yaml title="Prefer"
# languages/@python/chapter.yaml
sets:
  max-positional-parameters:
    value: 2
    in:
    - python-module
```
