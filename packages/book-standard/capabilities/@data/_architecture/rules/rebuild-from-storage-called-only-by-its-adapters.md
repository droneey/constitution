---
level: must
fact-type: code-calls-code
about:
  role: caller
  concept: code
with: []
tightens: null
---

No **production code** but its **aggregate repository**'s **adapter**
and a **queries port**'s **adapter** calls an **aggregate**'s **rebuild from storage**.
A **rebuild from storage** is known by the `${parameter.rebuild-word}` its **name** opens with.

## Why

A use case that builds an aggregate through its rebuild skips the precondition its starting
transition checks, and makes a state the business never allowed.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let order = restore({ id: input.orderId, lines: input.lines, status: Placed, version: 1 })

    await orderRepository.save(order, [], context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ orderRepository })
  return function(input, context)
    let placed = place(input.orderId, input.lines)

    await orderRepository.save(placed.order, [placed.event], context)
```
