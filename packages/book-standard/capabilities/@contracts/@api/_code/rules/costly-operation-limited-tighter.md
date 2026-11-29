---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: operation}
with: []
tightens: null
---

Every costly **operation** has a rate limit tighter than its caller's general one.

## Why

A limit set for cheap requests lets a caller spend, on a costly one, many times the capacity the limit meant to give it.

## Examples

```pseudo title="Avoid"
let callerRate = 100 per minute

let operationRates = {
  listOrders: callerRate,
  exportOrders: callerRate,
}
```

```pseudo title="Prefer"
let callerRate = 100 per minute
let exportRate = 5 per hour

let operationRates = {
  listOrders: callerRate,
  exportOrders: exportRate,
}
```
