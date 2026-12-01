---
level: should
fact-type: code-delivers-event
about:
  role: receiver
  concept: feature
with: []
tightens: null
---

No **feature** subscribes to another **feature**'s **events**: its **reaction** to them is a **use case** of a **composition module**. Every **reaction** of a **feature** to its own **event** lies in that **feature**.

## Why

A feature that subscribes to another depends on it as much as on an import, and a chain of reactions spread through the features and composition is one no reader can follow from one place, while a feature's reaction to its own event depends on no other feature — orchestration, in the stricter form that lets no feature subscribe to another's events.

## Examples

```pseudo title="Avoid"
# shipping/application/use-cases/commands/ship-paid-order.use-case
function createShipPaidOrder({ shipmentRepository })
  return function(event: { orderId: OrderId }, context)
    let shipment = Shipment.schedule(ShipmentId.deriveFromOrder(event.orderId), event.orderId)

    call shipmentRepository.save(shipment, context)

# root/subscriptions
dispatcher.subscribe(OrderPaid, shipPaidOrder)
```

```pseudo title="Prefer"
# composition/paid-order-shipping/application/use-cases/commands/ship-paid-order.use-case
import { OrderPaid } from "features/billing"
import { ScheduleShipment } from "features/shipping"

function createShipPaidOrder({ scheduleShipment }: { scheduleShipment: ScheduleShipment })
  return function(event: OrderPaid, context)
    let input = { shipmentId: ShipmentId.deriveFromOrder(event.orderId), orderId: event.orderId }

    call scheduleShipment(input, context)

# root/subscriptions
dispatcher.subscribe(OrderPaid, shipPaidOrder)
```
