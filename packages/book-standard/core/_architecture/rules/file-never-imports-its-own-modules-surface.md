---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: file}
with: []
tightens: null
---

Every **file** inside a **folder module** imports its own **folder**'s **files** directly, never the **surface** of a **folder** that holds it, its **folder module**'s **surface** included.

## Why

A file that imports its own surface imports itself, and that is where cycles begin.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
import Line from "features/orders"
import OrderId from "features/orders"

type Order = {
  id: OrderId,
  lines: Line[],
}
```

```pseudo title="Prefer"
# orders/domain/order/entities/order.aggregate
import Line from "./order-line.entity"
import OrderId from "../value-objects"

type Order = {
  id: OrderId,
  lines: Line[],
}
```
