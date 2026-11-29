---
level: must
fact-type: function-returns-value
about: {role: function, concept: aggregate-move}
with: []
tightens: null
---

Every **aggregate move** returns a new **value**, made by `dataclasses.replace` within its **stage** or by the constructor of the **stage** it moves to.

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
