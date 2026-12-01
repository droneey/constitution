---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: module
with: []
tightens: null
---

All **files** and **modules** import one another in one direction, forming no cycle, direct or through a chain.

## Why

A cycle ties two modules into one unit that can be neither tested nor changed apart — the acyclic dependencies principle.

## Examples

```pseudo title="Avoid"
# billing/domain/order/entities/order.aggregate
import Invoice from "../../invoice/entities"

# billing/domain/invoice/entities/invoice.aggregate
import Order from "../../order/entities"
```

```pseudo title="Prefer"
# billing/domain/order/entities/order.aggregate
type Order = { id: OrderId, lines: List<OrderLine> }

# billing/domain/invoice/entities/invoice.aggregate
import OrderId from "../../order/value-objects"
```
