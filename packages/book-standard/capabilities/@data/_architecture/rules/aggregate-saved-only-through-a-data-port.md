---
level: must
fact-type: data-port-serves-value
about:
  role: value
  concept: aggregate
with: []
tightens: null
---

Every **aggregate** is saved and removed, and every **domain event** kept, only through an **aggregate repository** or a **unit-of-work port**.

## Why

A save made around the aggregate repository and the unit-of-work port keeps the aggregate apart from the events its transitions yielded, so the events are lost, or announce a change the store does not hold, when the program stops between the two writes — the transactional outbox.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository, outbox })
  return function(input, context)
    let order = await orderRepository.find(input.orderId, context)
    let cancelled = cancel(order)

    await orderRepository.save(cancelled.order, context)
    await outbox.add(cancelled.event, context)  # a second write
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = await orderRepository.find(input.orderId, context)
    let cancelled = cancel(order)

    await orderRepository.save(cancelled.order, [cancelled.event], context)
```
