---
level: should
fact-type: code-registers-code
about: {role: registrar, concept: registration}
with: []
tightens: null
---

Every **registration** of a **delivery unit** names it by the **name** its **surface** offers.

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
