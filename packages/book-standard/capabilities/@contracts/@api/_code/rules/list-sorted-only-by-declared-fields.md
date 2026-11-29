---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: list}
with: []
tightens: null
---

Every **list** is sorted only by the fields its **operation** declares for sorting. An **API request** that sorts by another field is refused.

## Why

A sort by any field is both an oracle on hidden fields and a full scan the store has no index for.

## Examples

```pseudo title="Avoid"
function listOrders(request, context)
  return orderQueries.list({ sortBy: request.sort }, context)
```

```pseudo title="Prefer"
let listOrdersSort = oneOf("placedAt", "total")

function listOrders(request, context)
  let sort = listOrdersSort.parse(request.sort)

  return orderQueries.list({ sortBy: sort }, context)
```
