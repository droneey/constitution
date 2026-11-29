---
level: should
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: null
---

Every **call across a process boundary** can be cancelled by its caller.

## Why

A call that cannot be cancelled keeps working, and holding what it holds, for a caller who left.

## Examples

```pseudo title="Avoid"
# catalog/application/use-cases/queries/search-products.use-case
function createSearchProducts({ catalog })
  return function(input, context)
    return catalog.search(input.query, {
      deadline: context.deadline,
    })
```

```pseudo title="Prefer"
# catalog/application/use-cases/queries/search-products.use-case
function createSearchProducts({ catalog })
  return function(input, context)
    return catalog.search(input.query, {
      deadline: context.deadline,
      signal: context.signal,
    })
```
