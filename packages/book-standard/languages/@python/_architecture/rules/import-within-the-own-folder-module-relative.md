---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: import}
with: []
tightens: null
---

Every **import** a **file** makes of **code** in its **own folder module** is relative. Exempt: an **import** by a **file** that sits directly in its **import package**.

## Why

A file that imports its own folder module by its absolute name reads as if it crossed the module's border.

## Examples

```py title="Avoid"
# src/shop/features/orders/application/use_cases/commands/place_order_use_case.py
from shop.features.orders.application.contracts.payment_gateway_port import PaymentGatewayPort
from shop.features.orders.domain.order.entities.order_aggregate import DraftOrder
```

```py title="Prefer"
# src/shop/features/orders/application/use_cases/commands/place_order_use_case.py
from ...contracts.payment_gateway_port import PaymentGatewayPort
from ....domain.order.entities.order_aggregate import DraftOrder
```
