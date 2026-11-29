---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: integration-is-an-entry-of-its-own
---

Every **distributed package**'s integration into a host **framework** is a submodule of its **import package**, named after the **framework**.

## Why

An integration in the package's own modules is imported, and its framework with it, by every consumer, while a submodule named after the framework is imported only by those who use it and found under the name they look for.

## Examples

```text title="Avoid"
src/acme_money/
├── __init__.py
├── py.typed
├── money.py
└── fields.py               imports django for every consumer
```

```text title="Prefer"
src/acme_money/
├── __init__.py
├── py.typed
├── money.py
└── integrations/
    ├── __init__.py
    └── django/
        ├── __init__.py
        └── money_field.py
```
