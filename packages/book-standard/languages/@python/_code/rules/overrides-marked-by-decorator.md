---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: method
with: []
tightens: null
---

Every Python **module** uses the typing forms of its `requires-python`. An overriding **method** is decorated `@typing.override`, a narrowing **function** returns `TypeIs[T]`, and **code** kept for its old callers is decorated `@warnings.deprecated`. From 3.14, no **module** imports `from __future__ import annotations`. Every **annotation** is then written unquoted. Exempt: `__init__`, `__new__` and `__init_subclass__` from `@override`, and a `T` that is no subtype of the argument from `TypeIs`.

## Why

An unmarked override stops overriding unseen, `TypeGuard` narrows only the true branch, a docstring deprecation is never seen at the call, and string annotations defeat run-time readers — PEP 698, PEP 742, PEP 702 and PEP 649.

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

```py title="Avoid"
def check_is_shipped(order: Order) -> TypeGuard[ShippedOrder]:
    return isinstance(order, ShippedOrder)


def compute_order_total(order: Order) -> Decimal:
    """Return the order's total. Deprecated: read Order.total."""
    return order.total
```

```py title="Prefer"
def check_is_shipped(order: Order) -> TypeIs[ShippedOrder]:
    return isinstance(order, ShippedOrder)


@deprecated("Read Order.total instead.")
def compute_order_total(order: Order) -> Decimal:
    return order.total
```
