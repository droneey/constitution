---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: aggregate-save}
with: []
tightens: null
---

Every **save** of an **aggregate** keeps the **aggregate** and the **events** its transitions yielded in one **write**.

## Why

Events kept apart from their change are lost, or announce a change the store does not hold, when the program stops between the two writes — the transactional outbox.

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
