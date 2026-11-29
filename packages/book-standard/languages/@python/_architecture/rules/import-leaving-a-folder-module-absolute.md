---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: import}
with: []
tightens: null
---

Every **import** that leaves a **folder module**, its **file**'s **own folder module** or one inside it, is absolute: no relative **import** climbs out of a **folder module**.

## Why

A relative import that climbs out of its folder module hides from its reader that it crosses the module's border, which an import from the import package's name shows at a glance, and a file at the top of the import package that a packager or its path runs as the main module is named `__main__`, where only an absolute import resolves — the Python tutorial.

## Examples

```py title="Avoid"
# src/shop/main.py
from .root import run_program

# src/shop/features/orders/domain/order/entities/order_aggregate.py
from ......kernel.value_objects.money_value_object import Money
```

```py title="Prefer"
# src/shop/main.py
from shop.root import run_program

# src/shop/features/orders/domain/order/entities/order_aggregate.py
from shop.kernel.value_objects.money_value_object import Money
```
