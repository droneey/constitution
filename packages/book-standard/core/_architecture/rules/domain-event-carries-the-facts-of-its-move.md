---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: domain-event
with: []
tightens: null
---

Every **domain event** carries its **aggregate**'s **identifier**, the **aggregate version** its transition reached, the **instant** it happened and the **values** its move decided.

## Why

An event that names only its aggregate sends each reader to load a state that may have changed since, so a reaction acts on what the event never announced; one that carries what its readers need of its move spares them the load — the domain event pattern.

## Examples

```pseudo title="Avoid"
# orders/domain/order/events/order-shipped.event
type OrderShipped = { orderId: OrderId }
```

```pseudo title="Prefer"
# orders/domain/order/events/order-shipped.event
type OrderShipped = {
  orderId: OrderId,
  version: AggregateVersion,
  shippedAt: Instant,
  carrier: Carrier,
  trackingNumber: TrackingNumber,
}
```
