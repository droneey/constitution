---
level: must
fact-type: value-derived-from-value
about: {role: derived, concept: identifier}
with: []
tightens: null
---

Every **identifier** a **reaction** passes on is the **event**'s or derived from it, never minted anew.

## Why

A reaction that mints identifiers of its own starts something new on each delivery of one event.

## Examples

```pseudo title="Avoid"
# composition/order-shipping/application/use-cases/commands/ship-paid-order.use-case
return function(event: OrderPaid, context)
  let shipmentId = ShipmentId.create(randomUuid())
  call scheduleShipment({ shipmentId, orderId: event.orderId }, context)
```

```pseudo title="Prefer"
# composition/order-shipping/application/use-cases/commands/ship-paid-order.use-case
return function(event: OrderPaid, context)
  let shipmentId = ShipmentId.deriveFromOrder(event.orderId)
  call scheduleShipment({ shipmentId, orderId: event.orderId }, context)
```
