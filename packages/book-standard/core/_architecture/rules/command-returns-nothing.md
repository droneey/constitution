---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: command
with: []
tightens: null
---

Every **command**'s **use case** returns nothing but its **expected failure**, in its **language**'s form.

## Why

A command that returns data is half a query, which cannot be run again apart from the change — command–query separation, in its strict form, which leaves no exception for what the command created.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    if cart is <absent> then
      throw new CartNotFoundError(input.cartId)

    let order = place(input.orderId, cart)
    call orderRepository.save(order, context)

    return order  # half a query
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    if cart is <absent> then
      throw new CartNotFoundError(input.cartId)

    call orderRepository.save(place(input.orderId, cart), context)
```
