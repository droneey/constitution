---
level: should
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: span}
with: []
tightens: null
---

Every **work item**'s **span** is opened by the **trace middleware** alone.

## Why

A span each unit opens for itself is opened twice for one work item or not at all, and is named and ended differently from one feature to the next, while the one middleware every work item passes opens it once and alike for all.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, placeOrder, context)
  let span = tracer.startSpan("place order")  # a second span for the one work item

  await placeOrder(parsePlaceOrderInput(request.body), context)
  span.end()

  return accepted()
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(request, placeOrder, context)
  await placeOrder(parsePlaceOrderInput(request.body), context)

  return accepted()

# root/http
router.post("/orders", traceWorkItem("POST /orders", onPlaceOrder, config.trustedCallers))
```
