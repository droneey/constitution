---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: folder}
with: []
tightens: null
---

Every **folder** of an **import package** that holds a **module**, at any depth, holds an `__init__.py`.

## Why

A folder without one is a namespace package, which another installed distribution can merge into, and whose files nothing imports go unmeasured by coverage.

## Examples

```text title="Avoid"
src/shop/
├── __init__.py
└── features/               no __init__.py: a namespace package
    └── orders/
        ├── __init__.py
        └── order_totals.py
```

```text title="Prefer"
src/shop/
├── __init__.py
└── features/
    ├── __init__.py
    └── orders/
        ├── __init__.py
        └── order_totals.py
```
