---
level: must
fact-type: code-registers-code
about:
  role: registrar
  concept: composition-root
with: []
tightens: null
---

The **composition root** registers one **error** **handler** on each **server framework** it mounts,
which answers every **failure** that **framework** serves.
It is the **interface**'s **handler of last resort**, registered with the **framework** itself,
so that it also answers a **failure** the **framework** raises before any **operation** runs.

## Why

A failure the framework raises before any operation runs escapes every handler
but one the framework itself calls,
and two handlers on one framework answer the same failure in two shapes.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
router.onError(answerOrdersFailure)

# billing/presentation/bindings/queries/show-invoice
router.onError(answerBillingFailure)
```

```pseudo title="Prefer"
# root/routes
import { answerFailure } from "presentation/answer-failure"
import { listOrders, showOrder } from "features/orders"
import { showInvoice } from "features/billing"

function mountRoutes(server)
  server.onError(answerFailure)
  server.get("/orders", listOrders)
  server.get("/orders/:id", showOrder)
  server.get("/invoices/:id", showInvoice)
```
