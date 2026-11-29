---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: projection-switch}
with: []
tightens: null
---

Every **projection's switch** is one step that no **query** sees half made.

## Why

A switch made query by query answers the same question from two projections at once.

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
