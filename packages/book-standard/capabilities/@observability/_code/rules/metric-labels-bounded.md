---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: metric}
with: []
tightens: null
---

Every **metric** label takes its **values** from a bounded **set**, never an **identifier**, an **address** or free **text**.

## Why

Every distinct value of a label is a new series, and an unbounded label exhausts the store that holds them.

## Examples

```pseudo title="Avoid"
checkouts.add(1, {
  customerId: input.customerId,
  path: request.url
})
```

```pseudo title="Prefer"
checkouts.add(1, {
  "http.route": request.route,
  outcome: classifyOutcome(answer)
})
```
