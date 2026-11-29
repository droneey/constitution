---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: code}
with: []
tightens: retired-code-marked-deprecated
---

All **code** kept only for its old callers is decorated `@warnings.deprecated`.

## Why

A deprecation said only in a docstring is never seen where the code is called, so new callers keep coming, while the decorator warns at every call at run time and flags every call where it is written.

## Examples

```py title="Avoid"
def compute_order_total(order: Order) -> Decimal:
    """Return the order's total. Deprecated: read Order.total."""
    return order.total
```

```py title="Prefer"
@deprecated("Read Order.total instead.")
def compute_order_total(order: Order) -> Decimal:
    return order.total
```
