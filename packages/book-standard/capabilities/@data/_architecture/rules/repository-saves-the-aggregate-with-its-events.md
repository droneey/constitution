---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: aggregate-save
with: []
tightens: null
---

Every **save** of an **aggregate** keeps the **aggregate** and the **events** its transitions yielded in one **write**, through the **event outbox**. The **event outbox**'s **relay** misses no committed **outbox entry**: it reads the entries in an order the **store** fixes at their commit, or, by numbers handed out as each **transaction** began, only up to the oldest **transaction** still open, never up to the highest number it has seen. A **relay** that publishes to a message broker publishes each ordering key's entries in their order of commit. While the **event outbox** has a **direct relay**, a **held event** stays in its **outbox entry**, marked held for its **reaction**, and holds back from that **reaction** only the later **events** of its **aggregate**. An **operator**'s **command** reaches that entry only through a **port** over the **event outbox**, where it hands the **event** on again or gives it up, and no edit of the **store** releases it.

## Why

Events kept apart from their change are lost when the program stops between two writes, a relay that reads past an open transaction skips its entry for good, and a held entry that stops the relay or is released by hand stalls every event or parts a saga step from its event — the transactional outbox, relayed in order.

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
