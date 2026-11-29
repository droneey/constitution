---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: module}
with: []
tightens: null
---

While its **code**'s `requires-python` floor is 3.14 or later, no **module** imports `from __future__ import annotations`.

## Why

A quoted annotation, or the future import, turns annotations into strings that code reading them at run time, such as a parser or a framework's injection, cannot always resolve, while from 3.14 the language evaluates them lazily by itself.

## Examples

```py title="Avoid"
from __future__ import annotations  # requires-python is >=3.14


@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    id: OrderId
    lines: tuple[OrderLine, ...]
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    id: OrderId
    lines: tuple[OrderLine, ...]
```
