---
level: should
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: import
with: []
tightens: null
---

Every **import** of its **import package**'s **code** is relative inside its **file**'s **own folder module** and absolute outside it. Exempt: an **import** by a **file** that sits directly in its **import package**.

## Why

A relative import that climbs out of its folder module hides from its reader that it crosses the module's border, which an import from the import package's name shows at a glance, and an absolute import of the file's own folder module reads as if it crossed that border — the Python tutorial.

## Examples

```py title="Avoid"
# src/shop/features/orders/domain/order/entities/order_aggregate.py
from ......kernel.value_objects.money_value_object import Money
```

```py title="Prefer"
# src/shop/features/orders/domain/order/entities/order_aggregate.py
from shop.kernel.value_objects.money_value_object import Money
```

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
