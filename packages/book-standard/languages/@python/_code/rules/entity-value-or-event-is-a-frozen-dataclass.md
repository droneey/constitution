---
level: should
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: value
with: []
tightens: value-immutable-by-default
---

Every **type** of an **entity**, a **value** equal by its data or an **event** is a **dataclass** declared with `frozen=True, slots=True`. It holds each map as a `frozendict` while the `requires-python` floor is 3.15 or later, and typed `Mapping` while it is lower. It holds each sequence as a tuple. Exempt: an **invariant value**.

## Why

A mutable dataclass lets any holder change the value under every other holder, one without slots can still be changed through its `__dict__`, and a `dict` behind `Mapping` makes the value unhashable where a `frozendict` keeps it hashable.

## Examples

```py title="Avoid"
@dataclass(kw_only=True)
class OrderPlaced:
    order_id: OrderId
    line_ids: list[LineId]
    placed_at: datetime
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class OrderPlaced:
    order_id: OrderId
    line_ids: tuple[LineId, ...]
    placed_at: datetime
```
