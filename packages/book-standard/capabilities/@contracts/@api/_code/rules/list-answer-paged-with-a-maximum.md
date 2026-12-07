---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: list
with: []
tightens: outside-read-bounded
---

Every **list** **answer** is paged, with a maximum page size its caller cannot raise. A page asked for beyond the maximum is cut to it or refused, and one asked for with no size gets a default size no larger. The order a **list** is paged over ends on a key no two of its items share.

## Why

One request for every row exhausts the program's memory and its store, and an order with ties skips or repeats the tied rows at a page's edge.

## Examples

```pseudo title="Avoid"
function listOrders(request, context)
  return orderQueries.list(request.filter, {
    limit: request.pageSize,
  }, context)
```

```pseudo title="Prefer"
let defaultPageSize = 50
let maxPageSize = 200

function listOrders(request, context)
  return orderQueries.list(request.filter, {
    limit: min(request.pageSize ?? defaultPageSize, maxPageSize),
  }, context)
```
