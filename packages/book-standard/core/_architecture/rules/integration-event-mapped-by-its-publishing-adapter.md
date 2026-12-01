---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: integration-event
with: []
tightens: null
---

Every **integration event** is mapped from its **domain event** by the **adapter** that publishes it. No **domain event** leaves the **program** as it is.

## Why

A domain event sent as it is makes the domain model a contract other programs read, so every change of the model breaks them — a published language.

## Examples

```pseudo title="Avoid"
# infrastructure/broker/order-events.adapter
function publish(event, context)
  call broker.publish("orders", event, context)
```

```pseudo title="Prefer"
# infrastructure/broker/order-events.adapter
function publish(event: OrderPlaced, context)
  call broker.publish("orders", convertToOrderPlacedMessage(event), context)

function convertToOrderPlacedMessage(event)
  return {
    type: "order.placed.v1",
    orderId: String(event.orderId),
    total: { amount: Decimal.toString(event.total.amount), currency: event.total.currency },
  }
```
