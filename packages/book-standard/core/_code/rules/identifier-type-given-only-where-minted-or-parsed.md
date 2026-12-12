---
level: should
fact-type: value-built-by-code
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Every **entity**'s **identifier** **type** is given only by the one **function**
that mints new ones, or where one is parsed from outside.

## Why

An identifier type given anywhere else proves nothing of where its value came from,
so a value made up in passing passes for one the program minted.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
let orderId = request.params.orderId as OrderId
call cancelOrder({ orderId }, context)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
let input = parseCancelOrderInput(request.params)
call cancelOrder(input, context)

# orders/domain/order/value-objects/order-id.value-object
function OrderId.create(text) -> OrderId | InvalidOrderIdError
```
