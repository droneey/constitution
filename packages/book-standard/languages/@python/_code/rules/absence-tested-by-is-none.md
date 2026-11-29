---
level: must
fact-type: code-compares-value
about: {role: value, concept: absence}
with: []
tightens: null
---

Every **absence** is tested by `is None` or `is not None`, and a default for it chosen on that test, never by `if not x` or `x or default` while the **value** is not a `bool`.

## Why

A negation and an `or` also treat `0`, `''` and `[]` as absent, a bug waiting for its input.

## Examples

```py title="Avoid"
_DEFAULT_FREE_DELIVERY_FROM: Final = Decimal("100")


def resolve_free_delivery_from(configured: Decimal | None) -> Decimal:
    return configured or _DEFAULT_FREE_DELIVERY_FROM  # a configured 0 reads as absent
```

```py title="Prefer"
_DEFAULT_FREE_DELIVERY_FROM: Final = Decimal("100")


def resolve_free_delivery_from(configured: Decimal | None) -> Decimal:
    if configured is None:
        return _DEFAULT_FREE_DELIVERY_FROM
    return configured
```
