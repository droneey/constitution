---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: constant}
with: []
tightens: null
---

Every **constant** is annotated `Final`.

## Why

The case only asks a reader not to rebind the name, so without `Final` a rebinding passes the type check and changes the constant for every reader of the module.

## Examples

```py title="Avoid"
MAX_CART_LINES = 100  # a rebinding passes the type check
```

```py title="Prefer"
from typing import Final

MAX_CART_LINES: Final = 100
```
