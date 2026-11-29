---
level: must
fact-type: occurrence-precedes-occurrence
about: {role: later, concept: projection-switch}
with: []
tightens: null
---

Every **projection's switch** to its rebuilt **store** happens only once that **store** has taken every **event** the live one took.

## Why

A switch made before the rebuilt store caught up answers from a projection that misses the changes made while it was built.

## Examples

```text title="Avoid"
order_summaries_v2
  10:20  rebuild loaded every order
  10:20  queries moved to v2, one
         query kind at a time; events
         since 10:00 still waiting
```

```text title="Prefer"
order_summaries_v2
  10:20  rebuild loaded every order
  10:24  v2 has taken every event
         the live one took
  10:24  alias order_summaries moved
         to v2 in one step
```
