---
level: must
fact-type: code-runs-work
about:
  role: work
  concept: work
with: []
tightens: null
---

All asynchronous **work** is waited for or held by a **concurrency scope**.

## Why

Forgotten work fails where nobody listens,
and work no scope holds leaks resources and reports to nobody — structured concurrency.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository, receipts })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)
    let order = place(input.orderId, cart)

    await orderRepository.save(order, context)
    receipts.send(order, context)  # nobody awaits it
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository, receipts })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)
    let order = place(input.orderId, cart)

    await orderRepository.save(order, context)
    await receipts.send(order, context)
```
