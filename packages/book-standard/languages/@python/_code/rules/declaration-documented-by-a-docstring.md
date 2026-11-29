---
level: must
fact-type: comment-explains-code
about: {role: code, concept: declaration}
with: []
tightens: null
---

Every **declaration** that is documented is documented by a **docstring**.

## Why

Documentation written as a comment above a declaration is missed by `help()`, the editor and the documentation generators, which read only its docstring.

## Examples

```py title="Avoid"
# Cancel an order that has not shipped.
def cancel_order(order: Order, *, reason: CancelReason) -> CancelledOrder:
    return CancelledOrder(id=order.id, reason=reason)
```

```py title="Prefer"
def cancel_order(order: Order, *, reason: CancelReason) -> CancelledOrder:
    """Cancel an order that has not shipped."""
    return CancelledOrder(id=order.id, reason=reason)
```
