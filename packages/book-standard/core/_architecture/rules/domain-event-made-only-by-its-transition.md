---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: domain-event
with: []
tightens: null
---

Every **domain event** is made only by the transition that decided it, never by other **code**, a **use case** among them. Every **aggregate transition** whose move the business announces returns the **domain event** it decided beside the **state** it reaches.

## Why

An event made apart from the transition that decided it can announce what the transition never decided, or miss what it did — the domain event pattern.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/ship-order.use-case
function createShipOrder({ orderRepository, clock })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    let event = { orderId: order.id, shippedAt: clock.readTime() }

    call orderRepository.save(ship(order), [event], context)
```

```pseudo title="Prefer"
# orders/domain/order/events/order-shipped.event
type OrderShipped = { orderId: OrderId, shippedAt: Instant }

# orders/domain/order/transitions/order.transitions
function ship(order, now)
  if order.status is not Paid then
    throw new OrderNotPaidError(order.id)

  return {
    order: { ...order, status: Shipped },
    event: { orderId: order.id, shippedAt: now }
  }

# orders/application/use-cases/commands/ship-order.use-case
function createShipOrder({ orderRepository, clock })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    let shipped = ship(order, clock.readTime())

    call orderRepository.save(shipped.order, [shipped.event], context)
```
