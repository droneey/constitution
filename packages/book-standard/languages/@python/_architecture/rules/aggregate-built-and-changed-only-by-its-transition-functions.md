---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: aggregate
with: []
tightens: aggregate-changed-only-by-its-transitions
---

Every **aggregate** is built and changed only by the **functions** of its **concept**'s ${parameter.aggregate-transition-folder}/, and by its **rebuild from storage** while that rebuild is a **function** of the **module** that declares the **aggregate**. It is never built or changed by its **methods**, and no other **code** calls `dataclasses.replace` or a constructor of the **aggregate**. Each **aggregate move** returns a new **value** made by `dataclasses.replace` within its **stage** or by the constructor of the **stage** it moves to.

## Why

Python cannot keep a constructor private, so an aggregate built or changed outside its transitions skips the checks they make, and only a folder of their own lets the imports keep the presentation and the adapters from the transitions, while a value made by `replace` or by a stage's constructor runs `__post_init__` again, so its invariants hold after every transition.

## Examples

```py title="Avoid"
# src/shop/features/orders/domain/order/entities/order_aggregate.py
@dataclass(frozen=True, slots=True, kw_only=True)
class DraftOrder:
    id: OrderId
    delivery_address: Address
    version: int

    def change_address(self, address: Address) -> DraftOrder:
        return replace(self, delivery_address=address, version=self.version + 1)
```

```py title="Prefer"
# src/shop/features/orders/domain/order/transitions/order_transitions.py
def change_delivery_address(order: DraftOrder, address: Address) -> DraftOrder:
    return replace(order, delivery_address=address, version=order.version + 1)
```
