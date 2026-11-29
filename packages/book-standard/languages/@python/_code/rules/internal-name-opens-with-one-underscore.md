---
level: should
fact-type: name-opens-with-word
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** kept to its **module** or its **class** opens with a single underscore.

## Why

A leading underscore is the one mark Python's readers, its tools and `from <module> import *` read as kept to its module or class, so an internal name without it is taken for part of what the module offers and called from outside, where a change to it breaks the caller.

## Examples

```py title="Avoid"
# orders/pricing.py
TAX_RATE: Final = Decimal("0.23")


def round_to_cents(amount: Decimal) -> Decimal:  # kept to the module, unmarked
    return amount.quantize(Decimal("0.01"))


def price_with_tax(net: Decimal) -> Decimal:
    return round_to_cents(net * (1 + TAX_RATE))
```

```py title="Prefer"
# orders/pricing.py
_TAX_RATE: Final = Decimal("0.23")


def _round_to_cents(amount: Decimal) -> Decimal:
    return amount.quantize(Decimal("0.01"))


def price_with_tax(net: Decimal) -> Decimal:
    return _round_to_cents(net * (1 + _TAX_RATE))
```
