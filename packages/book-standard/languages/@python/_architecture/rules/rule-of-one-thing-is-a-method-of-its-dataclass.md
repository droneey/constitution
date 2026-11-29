---
level: should
fact-type: artefact-lies-beside-artefact
about: {role: artefact, concept: rule-of-one-thing}
with: []
tightens: rule-of-one-thing-lives-beside-its-data
---

Every **rule of one thing** is a **method** or a property of that thing's **dataclass**, in the **dataclass**'s **file**.

## Why

A predicate, a derived value or an operation kept away from its dataclass is not found where Python's readers look for it, on the type, and is written again by each caller that needs it.

## Examples

```py title="Avoid"
# src/shop/features/carts/domain/cart/services/cart_total_service.py
def compute_cart_total(cart: Cart) -> Decimal:
    return sum((line.subtotal for line in cart.lines), Decimal(0))
```

```py title="Prefer"
# src/shop/features/carts/domain/cart/entities/cart_aggregate.py
@dataclass(frozen=True, slots=True, kw_only=True)
class Cart:
    id: CartId
    lines: tuple[CartLine, ...]

    @property
    def total(self) -> Decimal:
        return sum((line.subtotal for line in self.lines), Decimal(0))
```
