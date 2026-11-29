---
level: must
fact-type: code-offers-code
about: {role: offerer, concept: surface}
with: []
tightens: null
---

Every **surface** lists every **name** it offers in a sorted `__all__`.

## Why

A surface without `__all__` leaves its readers and the type checker to guess which of its names it offers, and an unsorted list buries an added or removed name in a reordered diff.

## Examples

```py title="Avoid"
# src/shop/features/orders/__init__.py
from .application.use_cases.commands.cancel_order_use_case import cancel_order
from .application.use_cases.commands.place_order_use_case import place_order
from .application.use_cases.queries.get_order_use_case import get_order
```

```py title="Prefer"
# src/shop/features/orders/__init__.py
from .application.use_cases.commands.cancel_order_use_case import cancel_order
from .application.use_cases.commands.place_order_use_case import place_order
from .application.use_cases.queries.get_order_use_case import get_order

__all__ = ["cancel_order", "get_order", "place_order"]
```
