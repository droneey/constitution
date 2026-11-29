---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: distributed-package-ships-its-types
---

Every **distributed package** whose **code** a **consumer** imports ships `py.typed` in its **import package**, beside its `__init__.py`.

## Why

Without the marker a consumer's type checker ignores the package's annotations.

## Examples

```text title="Avoid"
packages/money/src/acme_money/
├── __init__.py
└── money.py
```

```text title="Prefer"
packages/money/src/acme_money/
├── __init__.py
├── py.typed
└── money.py
```
