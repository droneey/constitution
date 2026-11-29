---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: function}
with: []
tightens: narrowing-proves-all-it-claims
---

Every **function** that narrows its argument returns `TypeIs[T]`, never `TypeGuard[T]`. Exempt: a **function** whose `T` is no subtype of its argument's **type**.

## Why

`TypeIs` narrows the false branch by the same check, while `TypeGuard` narrows only the true one and lets a function claim a type unrelated to what it was given.

## Examples

```py title="Avoid"
def check_is_shipped(order: Order) -> TypeGuard[ShippedOrder]:
    return isinstance(order, ShippedOrder)
```

```py title="Prefer"
def check_is_shipped(order: Order) -> TypeIs[ShippedOrder]:
    return isinstance(order, ShippedOrder)
```
