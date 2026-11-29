---
level: should
fact-type: implementation-implements-contract
about: {role: contract, concept: analytics-port}
with: []
tightens: null
---

Every **analytics service** is a sink behind the one **analytics port**, each sink an **adapter** of it.

## Why

A service wired into the code that sends is added or removed by edits across it, and each such edit can break the services already there — the open–closed principle.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, { placeOrder, webAnalytics, warehouse }, context)
  let orderId = placeOrder(parsePlaceOrderInput(request.body), context)

  call webAnalytics.capture(orderPlaced({ order_id: orderId }))
  call warehouse.insertEvent(orderPlaced({ order_id: orderId }))

  return created(orderId)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, { placeOrder, analytics }, context)
  let orderId = placeOrder(parsePlaceOrderInput(request.body), context)

  call analytics.send(orderPlaced({ order_id: orderId }))

  return created(orderId)

# root/analytics
let analytics = createFanOut([
  createWebAnalyticsSink(config.webAnalytics),
  createWarehouseSink(config.warehouse)
], reportFault)
```
