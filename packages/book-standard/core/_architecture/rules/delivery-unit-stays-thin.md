---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: delivery-unit
with: []
tightens: null
---

Every **delivery unit** does no more than read its input off what its **calling framework** hands it, call the **operations** whose results it presents, and present what they return or what reaches it through the **progress reporter**, and it decides no **rule of the business**.

## Why

A rule of the business decided in a delivery unit can be neither reused by another transport nor tested without it — Humble Object.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlace(request, { placeOrder, orderIds }, context)
  let input = parsePlaceOrderInput(
    { orderId: orderIds.next(), ...request.body })

  if input.total > 100
    input.discount = 10

  placeOrder(input, context)

  return created(input.orderId)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlace(request, { placeOrder, orderIds }, context)
  let input = parsePlaceOrderInput(
    { orderId: orderIds.next(), ...request.body })

  # Why: the error filter answers a refused input or order for every command
  call placeOrder(input, context)

  return created(input.orderId)
```
