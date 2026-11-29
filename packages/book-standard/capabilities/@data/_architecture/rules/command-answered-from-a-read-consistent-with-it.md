---
level: must
fact-type: code-calls-code
about: {role: caller, concept: delivery-unit}
with: []
tightens: null
---

Every **delivery unit** that answers a **command** with what it started reads it from a **store** consistent with the **write**, running the **command** and then a **query** of that **store**, or, while no such **store** answers, answers that the **command** was accepted.

## Why

A read from a store that lags answers that what the command started does not exist, and its caller retries a change that already landed — read-your-writes consistency.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, { placeOrder, getOrder }, context)
  let input = parsePlaceOrderInput(request.body)

  await placeOrder(input, context)

  return created(await getOrder({ orderId: input.orderId }, context))  # getOrder reads a replica that lags
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, { placeOrder }, context)
  let input = parsePlaceOrderInput(request.body)

  await placeOrder(input, context)

  return accepted({ orderId: input.orderId })
```
