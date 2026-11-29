---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: projection-rebuild}
with: []
tightens: null
---

While its **projection**'s **queries** are served, every **projection's rebuild** fills a new **store** beside the live one, which goes on answering its **queries** and taking its **events** until the **projection's switch**. Exempt: the rebuild of a **projection** whose **queries** are answered as unavailable while it runs.

## Why

A projection emptied and rebuilt in place answers its queries with a part of its data while it fills, so a list shows half its items and a total counts half its rows, with nothing to tell the reader that the answer is partial.

## Examples

```text title="Avoid"
rebuild of order_summaries
  1  empty order_summaries
  2  refill order_summaries     queries answered
                                from it meanwhile
```

```text title="Prefer"
rebuild of order_summaries
  1  build order_summaries_v2 beside it
  2  order_summaries goes on answering
     queries and taking events
  3  switch to order_summaries_v2
```
