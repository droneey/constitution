---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: business-rule}
with: []
tightens: null
---

Every **rule of the business** lives in the **domain model**, even one with a single consumer.

## Why

A rule of the business kept at a caller is skipped by the next caller, so the business holds through one door and not another.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlace(request, placeOrder, context)
  if request.body.total < minimumTotal then
    return badRequest(BelowMinimumError)

  call placeOrder(parsePlaceOrderInput(request.body), context)
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
function place(orderId, cart)
  if cart.total < minimumTotal then
    throw new BelowMinimumError(cart.total)

  return { id: orderId, status: Placed, lines: cart.lines }

# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    call orderRepository.save(place(input.orderId, cart), context)
```
