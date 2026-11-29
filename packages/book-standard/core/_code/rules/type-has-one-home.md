---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: type}
with: []
tightens: null
---

Every **type** is declared once.

## Why

A type declared twice drifts the first time one copy changes, and a value of one copy is then rejected, or wrongly let through, where the other is expected — a single source of truth.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
type OrderId = Brand<String, "Order">

# invoices/domain/invoice/entities/invoice.aggregate
type OrderId = Brand<String, "Order">
```

```pseudo title="Prefer"
# kernel/value-objects/order-id.value-object
type OrderId = Brand<String, "Order">

# orders/domain/order/entities/order.aggregate
import { OrderId } from "kernel"

# invoices/domain/invoice/entities/invoice.aggregate
import { OrderId } from "kernel"
```
