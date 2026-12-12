---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: import
with: []
tightens: null
---

Every **import** by a **file** that runs as the main **module**, such as `main.py` or `__main__.py`,
is absolute.

## Why

A file that a packager or its path runs as the main module is named `__main__` and has no package,
so a relative import in it fails at launch, while `python -m` hides the fault — the Python tutorial.

## Examples

```py title="Avoid"
# src/shop/main.py
from .root import run_program
```

```py title="Prefer"
# src/shop/main.py
from shop.root import run_program
```
