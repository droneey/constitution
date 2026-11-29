---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: method}
with: []
tightens: override-marked-where-declared
---

Every **method** that overrides one of a base **class** is decorated `@typing.override`. Exempt: `__init__`, `__new__` and `__init_subclass__`.

## Why

An unmarked override stops overriding unseen when its base renames or drops its counterpart, while a marked one then fails the type check.

## Examples

```py title="Avoid"
class OrderNotFoundError(LookupError):
    def __init__(self, order_id: OrderId) -> None:
        super().__init__(order_id)
        self.order_id = order_id

    def __str__(self) -> str:
        return f"order {self.order_id} not found"
```

```py title="Prefer"
class OrderNotFoundError(LookupError):
    def __init__(self, order_id: OrderId) -> None:
        super().__init__(order_id)
        self.order_id = order_id

    @override
    def __str__(self) -> str:
        return f"order {self.order_id} not found"
```
