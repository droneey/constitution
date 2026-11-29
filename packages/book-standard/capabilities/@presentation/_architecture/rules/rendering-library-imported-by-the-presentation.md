---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: library}
with: []
tightens: null
---

The **library** that renders the **interface** has its home in the **presentation** and the **interface**'s shared **components**. Outside the **edge**, that is the **presentation** of **features**, of **composition modules** and of the **program**, its **screens**, **widgets** and **components**, and the **binding units** built on the **library**'s **state** API, and the shared **components** of ${parameter.source-folder}/${parameter.piece}/${parameter.ui-kit-folder}/; at the **edge**, the generic **components** and **component primitives** of ${parameter.libs}/${parameter.ui-kit-folder}/.

## Why

The view library is what a component is written in and what a binding unit is built on, and one imported anywhere else outside the edge ties a layer that renders nothing to it.

It builds on `layer-imports-dependencies-by-its-role`.

## Examples

```pseudo title="Avoid"
# orders/domain/order/value-objects/order-status.value-object
import { Element } from "view-library"

type OrderStatus = Pending | Paid | Shipped

let ORDER_STATUS_ICONS: Map<OrderStatus, Element> = { Pending: ClockIcon(), Paid: CheckIcon(), Shipped: TruckIcon() }
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/order-status.value-object
type OrderStatus = Pending | Paid | Shipped

# orders/presentation/components/orders-status-badge/orders-status-badge
import { Element } from "view-library"

let ORDER_STATUS_ICONS: Map<OrderStatus, Element> = { Pending: ClockIcon(), Paid: CheckIcon(), Shipped: TruckIcon() }
```
