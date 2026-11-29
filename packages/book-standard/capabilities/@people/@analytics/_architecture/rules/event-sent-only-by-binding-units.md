---
level: must
fact-type: code-delivers-event
about: {role: event, concept: analytics-event}
with: []
tightens: null
---

Only a **binding unit** sends an **analytics event**, translating what the **user** did and what its **operation** returned into **events**. No **unit** of a **feature**'s **domain layer**, **application layer** or **infrastructure** sends one, nor a **delivery unit** that is no **binding unit**. Exempt: an **analytics event** of the **interface** that no **operation** serves, such as a **page view** or a panel opened.

## Why

A feature that tracks must know the product's whole vocabulary of events, a concern of the product rather than of any feature, and changes whenever that vocabulary does; a unit that renders and sends as well must be handed the port the events go through, and can no longer be shown or tested with plain data.

It builds on `code-placed-by-its-reason-to-change`.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository, analytics })
  return function(input, context)
    let order = createOrder(input.lines)

    call orderRepository.save(order, [], context)
    call analytics.send(orderPlaced({ order_id: order.id }))

    return order.id
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let order = createOrder(input.lines)

    call orderRepository.save(order, [], context)

    return order.id

# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, { placeOrder, analytics }, context)
  let orderId = placeOrder(parsePlaceOrderInput(request.body), context)

  call analytics.send(orderPlaced({ order_id: orderId }))

  return created(orderId)
```
