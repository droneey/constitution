---
level: must
fact-type: value-has-type
about: {role: type, concept: type}
with: []
tightens: unchecked-type-never-used
---

No **type** of a **parameter**, a return or a **type** argument is left unannotated, where it reads as `Any`.

## Why

`Any` passes every check in both directions, so one unannotated parameter spreads unchecked values into every caller and callee.

## Examples

```py title="Avoid"
def compute_order_total(lines):
    return sum((line.subtotal for line in lines), Decimal(0))
```

```py title="Prefer"
def compute_order_total(lines: Sequence[OrderLine]) -> Decimal:
    return sum((line.subtotal for line in lines), Decimal(0))
```
