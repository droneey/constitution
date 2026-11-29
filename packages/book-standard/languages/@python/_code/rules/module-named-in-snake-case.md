---
level: must
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: file-name-in-its-owners-case
---

Every **name** of a **module**, a **stub** or a **folder** of the **import package** or of ${parameter.separate-spec-folder}/ is written in snake_case. Exempt: the **name** of a `__pycache__/` **folder** or a `.pyc` **file** the **interpreter** writes.

## Why

A module's name is the name it is imported by, and a module named with a hyphen cannot be imported at all, since the language allows none in a name, while a folder of specs named in another case than the modules it mirrors is not found from them.

## Examples

```text title="Avoid"
src/shop/
├── __init__.py
├── order-totals.py         cannot be imported
└── PaymentGateway/
    ├── __init__.py
    └── stripeAdapter.py
```

```text title="Prefer"
src/shop/
├── __init__.py
├── order_totals.py
└── payment_gateway/
    ├── __init__.py
    └── stripe_adapter.py
```
