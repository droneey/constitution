---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: chapter
with: []
tightens: null
---

No two independent **chapters** that one **rule**'s **reach** holds set different values for one unordered **rule parameter**.

## Why

Of unordered values the one the most specific chapter in a rule's reach sets holds, and two chapters of which neither is more specific leave it no such one, so the rule demands one value or the other by the order its chapters are read in. Ordered values combine, the strictest holding, so two chapters that set a bound apart are both held and never clash.

## Examples

```yaml title="Avoid"
# implementations/@jest/chapter.yaml
sets:
  spec:
    value: test
    in: []
# implementations/@vitest/chapter.yaml, beside jest in one rule's `with`
sets:
  spec:
    value: spec
    in: []
```

```yaml title="Prefer"
# implementations/@jest/chapter.yaml
sets:
  spec:
    value: test
    in: []
# implementations/@vitest/chapter.yaml
sets:
  spec:
    value: test
    in: []
```
