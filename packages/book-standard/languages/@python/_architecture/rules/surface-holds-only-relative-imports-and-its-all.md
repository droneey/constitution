---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: surface}
with: []
tightens: surface-only-re-exports
---

Every **surface** holds only `from .<module> import <Name>` lines and its `__all__`.

## Why

A surface that holds a declaration or logic of its own is code its folder's members cannot import without a cycle, and a reader cannot tell what the folder offers from what it computes.

## Examples

```py title="Avoid"
# src/shop/features/orders/__init__.py
from .application.use_cases.commands.place_order_use_case import place_order

DEFAULT_CURRENCY: Final = Currency.EUR

__all__ = ["DEFAULT_CURRENCY", "place_order"]
```

```py title="Prefer"
# src/shop/features/orders/__init__.py
from .application.use_cases.commands.place_order_use_case import place_order

__all__ = ["place_order"]
```
