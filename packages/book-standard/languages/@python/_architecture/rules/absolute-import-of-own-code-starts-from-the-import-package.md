---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: import}
with: []
tightens: null
---

Every absolute **import** of the **import package**'s own **code** that leaves its **file**'s **own folder module**, or that a **file** directly in the **import package** makes, starts from the **import package**'s **name**. Exempt: an **import** by the **import package**'s own **surface**.

## Why

A relative import that climbs out of its folder module hides from its reader that it crosses the module's border, which an import from the import package's name shows at a glance, and a file at the top of the import package that a packager or its path runs as the main module is named `__main__`, where only an absolute import resolves — the Python tutorial.

## Examples

```py title="Avoid"
# src/shop/main.py
from src.shop.root import run_program
```

```py title="Prefer"
# src/shop/main.py
from shop.root import run_program
```
