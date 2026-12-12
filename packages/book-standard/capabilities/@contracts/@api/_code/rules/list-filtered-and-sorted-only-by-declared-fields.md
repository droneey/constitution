---
level: must
fact-type: value-compared-by-value
about:
  role: value
  concept: list
with: []
tightens: null
---

Every **list** is filtered and sorted only by the fields its **operation** declares for each.
An **API request** that filters or sorts by another field is refused.

## Why

A filter or a sort on a hidden field tells its caller, by the rows it returns or their order,
what that field holds, and one on a field the store has no index for is a full scan.

## Examples

```pseudo title="Avoid"
function listOrders(request, context)
  return orderQueries.list({ where: request.filter }, context)  # filter[riskScore]=90 reveals flagged orders
```

```pseudo title="Prefer"
let listOrdersFilter = closed {
  status: optional OrderStatus,
  placedAfter: optional Instant,
}

function listOrders(request, context)
  let filter = listOrdersFilter.parse(request.filter)

  return orderQueries.list({ where: filter }, context)
```
