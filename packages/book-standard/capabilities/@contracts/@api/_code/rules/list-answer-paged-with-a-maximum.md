---
level: must
fact-type: value-has-measure
about: {role: value, concept: list}
with: []
tightens: outside-read-bounded
---

Every **list** **answer** is paged, never longer than a maximum page size its caller cannot raise. A page asked for beyond the maximum is cut to it or refused, and one asked for with no size gets a default size no larger.

## Why

One request for every row otherwise exhausts the program's memory and its store for every other caller.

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
