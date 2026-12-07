---
level: should
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: module
with: []
tightens: null
---

From Python 3.14, no **module** imports `from __future__ import annotations`, and every **annotation** is written unquoted.

## Why

From 3.14 Python evaluates annotations only when they are read, so the old import and quoted annotations only turn each one into a string that every run-time reader, such as a dataclass or a validation library, must evaluate again in a scope that may no longer hold its names — PEP 649 and PEP 749.

## Examples

```py title="Avoid"
from __future__ import annotations


@dataclass(frozen=True)
class Order:
  order_id: OrderId
  lines: list['OrderLine']
```

```py title="Prefer"
@dataclass(frozen=True)
class Order:
  order_id: OrderId
  lines: list[OrderLine]
```
