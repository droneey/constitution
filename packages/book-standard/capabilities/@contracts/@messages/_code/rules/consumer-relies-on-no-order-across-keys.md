---
level: must
fact-type: code-uses-value
about: {role: code, concept: message-consumer}
with: []
tightens: null
---

No **message consumer** relies on an order between **messages** of different **ordering keys**.

## Why

A message broker keeps no order across keys, so a message consumer that counts on one works while one partition serves it and breaks on the first rebalance or second message consumer.

## Examples

```pseudo title="Avoid"
function onShipmentCreated(message, context)
  let order = localOrders.find(message.orderId, context)

  call localOrders.save(attachShipment(order, message.shipmentId), context)
# assumes the order's own message, of another key, came first
```

```pseudo title="Prefer"
function onShipmentCreated(message, context)
  let order = localOrders.find(message.orderId, context)

  if order is <absent> then
    throw new OrderNotYetKnownError(message.orderId)

  call localOrders.save(attachShipment(order, message.shipmentId), context)
```
