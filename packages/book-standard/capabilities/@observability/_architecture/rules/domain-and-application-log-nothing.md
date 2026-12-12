---
level: must
fact-type: code-logs-occurrence
about:
  role: writer
  concept: layer
with: []
tightens: null
---

The **domain layer** and the **application layer** leave logging to their callers and log nothing.
Only the **composition root** decides where the **program**'s log records go.

## Why

A domain layer or a use case that logs decides what an operator is told,
which only its caller knows enough to decide.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository, logger })
  return function(input, context)
    let order = await orderRepository.find(input.orderId, context)
    let cancelled = cancel(order)

    await orderRepository.save(cancelled.order, [cancelled.event], context)
    logger.info("order cancelled", { orderId: input.orderId })  # the use case decides what an operator is told
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = await orderRepository.find(input.orderId, context)
    let cancelled = cancel(order)

    await orderRepository.save(cancelled.order, [cancelled.event], context)

# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(request, cancelOrder, context)
  let input = parseCancelOrderInput(request.body)

  await cancelOrder(input, context)
  logger.info("order cancelled", { orderId: input.orderId })

  return done()
```
