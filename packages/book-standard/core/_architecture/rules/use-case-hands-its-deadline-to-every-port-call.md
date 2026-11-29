---
level: must
fact-type: call-carries-value
about: {role: call, concept: port-call}
with: []
tightens: null
---

Every **use case** hands every **port call** the **cancellation** its own **call** has and its **deadline** as the time it has left, in its **language**'s form, passed with each **call** or by a scope that encloses every **call** it awaits, whether or not the **port** crosses a **process** boundary. Exempt: a **use case** whose every **port call** is synchronous, which no **cancellation** can interrupt; a **call** among them that crosses a **process** boundary keeps a timeout of its own.

## Why

A use case cannot see which port calls cross a boundary, which the port hides from it, so one handed neither its cancellation nor its deadline keeps working behind the adapter, holding its connection, for a caller who left; handed both, a call that crosses a boundary can take the remaining deadline and be cancelled — deadline propagation.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(cancel(order))  # no cancellation, no time left
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(cancel(order), context)
```
