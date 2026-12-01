---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: from-outside
with: []
tightens: null
---

Every **value from outside** is parsed where it enters, once, and is trusted after.

## Why

A value parsed deep inside the code has travelled unchecked through everything before it.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
call placeOrder(request.body, context)

# orders/application/use-cases/commands/place-order.use-case
let lines = parseOrderLines(input.lines)

# orders/domain/order/order.aggregate
let quantity = parseQuantity(line.quantity)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
let input = parsePlaceOrderInput(request.body)
call placeOrder(input, context)

# orders/application/use-cases/commands/place-order.use-case
let order = Order.place(input.orderId, input.lines)
```
