---
level: should
fact-type: code-registers-code
about: {role: registered, concept: delivery-unit}
with: []
tightens: null
---

Every **delivery unit** is registered with its **calling framework** by the **composition root**, for each **address**, **handler**, subscription or schedule the **program** answers, a subscription registered with the **dispatcher** included. None is found by scanning the **code** that holds it, and none registers itself on import.

## Why

A unit found by scanning is answered by a framework's guess, so no one place lists what the program answers.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  let input = parseGetOrderInput(request.params)

  return ok(getOrder(input, context))

# registers itself on import
router.get("/orders/:id", showOrder)

# root/routes
call loadEvery("features/*/presentation")
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  let input = parseGetOrderInput(request.params)

  return ok(getOrder(input, context))

# root/routes
import { listOrders, showOrder } from "features/orders"

router.get("/orders", listOrders)
router.get("/orders/:id", showOrder)
```
