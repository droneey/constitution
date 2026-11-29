---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: business-rule}
with: []
tightens: null
---

Every **rule of the business** that one **enumeration** owns, a **predicate** or a **derived value** of it, is a **method** or a property of its `enum` **class**.

## Why

A predicate or a derived value of an enumeration kept away from its `enum` class is not found where Python's readers look for it, on the type, and is written again by each caller that needs it.

## Examples

```py title="Avoid"
# src/shop/features/orders/domain/order/services/order_status_service.py
def check_is_final(status: OrderStatus) -> bool:
    return status in {OrderStatus.DELIVERED, OrderStatus.CANCELLED}
```

```py title="Prefer"
# src/shop/features/orders/domain/order/value_objects/order_status_value_object.py
@unique
class OrderStatus(StrEnum):
    PLACED = "placed"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

    @property
    def is_final(self) -> bool:
        return self in {OrderStatus.DELIVERED, OrderStatus.CANCELLED}
```
