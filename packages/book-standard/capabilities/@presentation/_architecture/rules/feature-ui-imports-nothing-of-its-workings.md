---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: component
with: []
tightens: null
---

Every **component** of a **feature** reaches a **use case** or a **port**, the **kernel**'s among them, only through a **binding unit**.

## Why

An interface that imports how a feature works changes whenever that does, and a change of adapter reaches a screen — the dependency rule.

## Examples

```pseudo title="Avoid"
# orders/presentation/widgets/orders-recent-widget
import { createGetRecentOrders } from "../../application/use-cases/queries/get-recent-orders.use-case"
import { OrderQueriesPort } from "../../application/contracts/order-queries.port"
```

```pseudo title="Prefer"
# orders/presentation/widgets/orders-recent-widget
import { showRecentOrders } from "../bindings/queries/show-recent-orders"
```
