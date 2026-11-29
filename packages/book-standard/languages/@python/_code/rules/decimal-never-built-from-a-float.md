---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: null
---

Every `Decimal` **value** is built from a **string** or an `int`, never from a `float`.

## Why

`Decimal(0.1)` keeps the binary error of the float it was given, while `Decimal('0.1')` is exact.

## Examples

```py title="Avoid"
_VAT_RATE: Final = Decimal(0.23)  # keeps the float's binary error


def compute_gross(net: Decimal) -> Decimal:
    return net * (1 + _VAT_RATE)
```

```py title="Prefer"
_VAT_RATE: Final = Decimal("0.23")


def compute_gross(net: Decimal) -> Decimal:
    return net * (1 + _VAT_RATE)
```
