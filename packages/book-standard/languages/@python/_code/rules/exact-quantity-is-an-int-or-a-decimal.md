---
level: must
fact-type: value-has-type
about: {role: value, concept: exact-quantity}
with: []
tightens: exact-quantity-never-binary-float
---

Every **exact quantity** is an `int` of its smallest unit or a `decimal.Decimal`.

## Why

`Decimal(0.1)` keeps the binary error of the float it was given, while `Decimal('0.1')` is exact.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class CartLine:
    unit_price: float
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class CartLine:
    unit_price: Decimal
```
