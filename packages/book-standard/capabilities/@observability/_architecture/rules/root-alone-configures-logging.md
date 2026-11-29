---
level: must
fact-type: code-registers-code
about: {role: registrar, concept: composition-root}
with: []
tightens: null
---

Only the **composition root** decides where the **logging facade**'s records go.

## Why

Sinks configured in several places send records where no one place decides, and a test cannot replace them without touching the code that configured them.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, placeOrder, context)
  logger.addSink(fileSink("orders.log"))  # a second place decides where records go

  await placeOrder(parsePlaceOrderInput(request.body), context)
  logger.info("order placed")

  return accepted()
```

```pseudo title="Prefer"
# root/logging
let logger = createLogger({ sink: telemetryPipeline(stdout) })

# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, placeOrder, context)
  await placeOrder(parsePlaceOrderInput(request.body), context)
  logger.info("order placed")

  return accepted()
```
