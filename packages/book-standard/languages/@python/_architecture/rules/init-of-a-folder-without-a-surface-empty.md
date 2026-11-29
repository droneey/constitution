---
level: must
fact-type: code-lies-in-artefact
about: {role: container, concept: folder}
with: []
tightens: null
---

Every **folder** with no **surface** keeps its `__init__.py` empty. Exempt: ${parameter.composition-root}/.

## Why

An `__init__.py` that offers a layer's members lets one import reach both sides of a boundary and couples its caller to members it never uses.

## Examples

```py title="Avoid"
# src/shop/features/orders/domain/__init__.py
from .order.entities.order_aggregate import DraftOrder, PaidOrder
from .order.value_objects.order_id_value_object import OrderId

__all__ = ["DraftOrder", "OrderId", "PaidOrder"]
```

```text title="Prefer"
src/shop/features/orders/domain/
├── __init__.py          empty
└── order/
```
