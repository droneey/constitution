---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: message-consumer
with: []
tightens: null
---

Every **message consumer** serves one **message type**.

## Why

A message consumer of several types settles them all one way
and is changed whenever any of them changes,
and a reader looking for how one type is handled finds it among the others.

## Examples

```pseudo title="Avoid"
# shipping/presentation/consumers/orders
function onOrdersMessage(message, context)
  when message.type
    is "com.shop.orders.order-paid.v1" then call dispatchShipment(...)
    is "com.shop.orders.order-cancelled.v1" then call cancelShipment(...)
```

```pseudo title="Prefer"
# shipping/presentation/consumers/order-paid
function onOrderPaid(message, context)
  call dispatchShipment(parseOrderPaid(message), context)

# shipping/presentation/consumers/order-cancelled
function onOrderCancelled(message, context)
  call cancelShipment(parseOrderCancelled(message), context)
```
