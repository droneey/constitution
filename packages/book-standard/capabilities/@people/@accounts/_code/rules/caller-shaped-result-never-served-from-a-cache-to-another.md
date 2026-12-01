---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: value
with: []
tightens: null
---

No **value** shaped by its caller that a **call** returns is ever served from a cache to another caller. That holds for a **value** its caller's rights or tenant decide, which the cache keeps for that caller alone or keys by all that shaped it.

## Why

A result drawn from one caller's rights and served from a cache to the next hands over what the second could never read, with no check of access ever run.

## Examples

```pseudo title="Avoid"
# reports/application/use-cases/queries/get-sales-summary.use-case
function createGetSalesSummary({ salesQueries, cache })
  return function(input, context)
    return cache.getOrLoad(["sales-summary", input.month], () ->
      salesQueries.summarize(input.month, context))   # the first caller's tenant and rights, for all
```

```pseudo title="Prefer"
# reports/application/use-cases/queries/get-sales-summary.use-case
function createGetSalesSummary({ salesQueries, cache })
  return function(input, context)
    let actor = context.actor
    let key = ["sales-summary", actor.tenantId, actor.role, input.month]

    return cache.getOrLoad(key, () ->
      salesQueries.summarize(input.month, context))
```
