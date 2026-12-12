---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: api-request
with: []
tightens: null
---

Every **API request** is bounded in what it asks, and one past a bound is refused before it runs.
The bounds cover the items of a batch and the cost of a nested **query**.

## Why

A request with no bound on what it asks lets one caller exhaust the memory,
the disk or the time every caller shares, though its size passed every check.

## Examples

```pseudo title="Avoid"
function cancelOrders(request, context)
  for orderId in request.orderIds
    call cancelOrder({ orderId }, context)
```

```pseudo title="Prefer"
let maxOrdersPerBatch = 100

function cancelOrders(request, context)
  if request.orderIds.length > maxOrdersPerBatch then
    throw new BatchTooLargeError(maxOrdersPerBatch)

  for orderId in request.orderIds
    call cancelOrder({ orderId }, context)
```
