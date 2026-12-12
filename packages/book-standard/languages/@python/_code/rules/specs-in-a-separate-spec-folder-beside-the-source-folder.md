---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: spec
with: []
tightens: spec-found-from-its-units-path
---

Every **package**'s **specs** sit in `${parameter.separate-spec-folder}/` beside
`${parameter.source-folder}/`, never inside the **import package**, in **folders** that mirror the
**import package**'s.

## Why

A spec inside the import package ships to every consumer of the package,
and one away from its unit's mirrored path is not found from the unit, nor moved or deleted with it.

## Examples

```text title="Avoid"
orders/
├── pyproject.toml
└── src/orders/
    ├── __init__.py
    ├── checkout/
    │   ├── __init__.py
    │   └── pricing.py
    └── tests/
        └── test_pricing.py
```

```text title="Prefer"
orders/
├── pyproject.toml
├── src/orders/
│   ├── __init__.py
│   └── checkout/
│       ├── __init__.py
│       └── pricing.py
└── tests/
    └── checkout/
        └── test_pricing.py
```
