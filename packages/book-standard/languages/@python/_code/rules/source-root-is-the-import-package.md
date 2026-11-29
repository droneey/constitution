---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: code}
with: []
tightens: package-part-sits-in-its-named-folder
---

Every **package**'s **code** sits in its **import package**, `src/<import name>/`, and no **module** of it sits beside ${parameter.source-folder}/.

## Why

Code beside `src/` is importable from the working folder without being installed, so the specs pass against files the built package may not ship.

## Examples

```text title="Avoid"
shop/
├── pyproject.toml
├── shop/                   importable from the working folder uninstalled
│   ├── __init__.py
│   └── order_totals.py
└── tests/
    └── test_order_totals.py
```

```text title="Prefer"
shop/
├── pyproject.toml
├── src/
│   └── shop/
│       ├── __init__.py
│       └── order_totals.py
└── tests/
    └── test_order_totals.py
```
