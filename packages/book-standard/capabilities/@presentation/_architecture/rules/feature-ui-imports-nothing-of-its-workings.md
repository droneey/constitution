---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: component}
with: []
tightens: null
---

Every **widget** and **component** of a **feature** imports of its **feature** only the members its **surface** offers. It imports no **port** and no **use case** of it. Exempt: an **import** of a **use case**'s **read models** as **types** alone.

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
import type { RecentOrder } from "../../application/use-cases/queries/get-recent-orders.use-case"
```
