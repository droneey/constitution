---
level: should
fact-type: value-has-type
about: {role: value, concept: identifier}
with: []
tightens: identifier-branded-by-entity
---

Every **identifier** is a `NewType` over its primitive, named after what it identifies. Exempt: an **identifier** that keeps an **invariant**, such as a slug or a tenant's code.

## Why

Two identifiers typed by one primitive are swapped unseen, while the type checker refuses one `NewType` where another is expected, at no cost at run time, where the value is the primitive itself.

## Examples

```py title="Avoid"
def assign_courier(order_id: str, courier_id: str) -> Assignment:
    return Assignment(order_id=order_id, courier_id=courier_id)
```

```py title="Prefer"
OrderId = NewType("OrderId", str)
CourierId = NewType("CourierId", str)


def assign_courier(order_id: OrderId, courier_id: CourierId) -> Assignment:
    return Assignment(order_id=order_id, courier_id=courier_id)
```
