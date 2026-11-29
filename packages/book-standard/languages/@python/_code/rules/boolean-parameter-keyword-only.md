---
level: must
fact-type: function-takes-parameter
about: {role: function, concept: function}
with: []
tightens: function-takes-no-boolean-position
---

Every **function** declares each **boolean** **parameter** after a bare `*`, as keyword-only.

## Why

A boolean passed by position is a bare `True` or `False` at the call site, which says nothing of what it switches, while a keyword-only one is named at the call.

## Examples

```py title="Avoid"
def cancel_order(order: Order, notify_customer: bool) -> CancelledOrder:
    return CancelledOrder(id=order.id, notify_customer=notify_customer)


cancel_order(order, True)
```

```py title="Prefer"
def cancel_order(order: Order, *, notify_customer: bool) -> CancelledOrder:
    return CancelledOrder(id=order.id, notify_customer=notify_customer)


cancel_order(order, notify_customer=True)
```
