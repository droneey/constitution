---
level: should
fact-type: code-logs-occurrence
about:
  role: writer
  concept: driving-adapter
with: []
tightens: null
---

Every binding or **delivery unit** logs what its **use case** did,
including a **failure** the **use case** handled and excepting one it contained
and reported through the **fault reporter**, which that report already tells.

## Why

A use case logs nothing, so what it did is told to no operator unless the unit
that called it tells it.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(request, cancelOrder, context)
  try
    await cancelOrder(parseCancelOrderInput(request.body), context)
  catch OrderAlreadyShippedError as failure
    return refused(failure)

  return done()
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancelOrder(request, cancelOrder, context)
  let input = parseCancelOrderInput(request.body)

  try
    await cancelOrder(input, context)
  catch OrderAlreadyShippedError as failure
    logger.info("cancel refused", { orderId: input.orderId, code: failure.code })

    return refused(failure)

  logger.info("order cancelled", { orderId: input.orderId })

  return done()
```
