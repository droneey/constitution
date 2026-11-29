---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: piece}
with: []
tightens: null
---

Every **piece** two **adapter modules** share goes to **libs**, taking what it needs of the **program** as **parameters**, or, where it knows the **program** and holds no **effect**, to the top-level ${parameter.piece}/.

## Why

A piece placed against its meaning is not where a reader looks for it, and one the inner layers need, placed where they may not import it, is copied into each.

## Examples

```text title="Avoid"
features/orders/infrastructure/
├── database/
│   └── retry-on-deadlock     also imported by search/
└── search/
```

```text title="Prefer"
src/libs/
└── retries/
    └── retry-on-deadlock     takes isRetryable as a parameter
```
