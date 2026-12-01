---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** lives in the **domain model**, even one with a single consumer. Every **business value** with an **invariant**, such as an email address, an amount in its currency or a percentage, is a **value object** of the **domain model**, never a mechanism of the **presentation** or of an **adapter**.

## Why

A rule of the business kept at a caller, or an invariant checked by a mechanism of one door, is skipped by every other door into the program, so the business holds through one door and not another and a value that breaks it reaches the business rules.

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
