---
level: must
fact-type: parse-parses-value
about: {role: from, concept: from-outside}
with: []
tightens: null
---

Every **value from outside** is parsed once, and trusted after.

## Why

A value parsed again wherever it is used is parsed differently in each place.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
let input = parsePlaceOrderInput(request.body)
call placeOrder(input, context)

# orders/application/use-cases/commands/place-order.use-case
let lines = parseOrderLines(input.lines)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
let input = parsePlaceOrderInput(request.body)
call placeOrder(input, context)

# orders/application/use-cases/commands/place-order.use-case
let order = Order.place(input.orderId, input.lines)
```
