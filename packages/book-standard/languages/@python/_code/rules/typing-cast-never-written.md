---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: narrowing-proves-all-it-claims
---

No **code** writes a `typing.cast`.

## Why

A cast claims a type no check proved and the type checker believes it, so the failure surfaces later, far from the line that claimed it.

## Examples

```py title="Avoid"
def require_paid_order(order: Order) -> PaidOrder:
    return cast(PaidOrder, order)
```

```py title="Prefer"
def require_paid_order(order: Order) -> PaidOrder:
    if not isinstance(order, PaidOrder):
        raise OrderNotPaidError(order.id)
    return order
```
