---
level: should
fact-type: function-changes-runtime-entity
about: {role: changed, concept: value}
with: []
tightens: value-immutable-by-default
---

Every **entity**, **value** equal by its data or **event** holds each of its maps as a `frozendict` while the `requires-python` floor is 3.15 or later, and typed `Mapping` while it is lower. Exempt: an **invariant value**.

## Why

A mutable dataclass lets any holder change the value under every other holder, one without slots can still be changed through its `__dict__`, and a `dict` behind `Mapping` makes the value unhashable where a `frozendict` keeps it hashable.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class PriceListPublished:
    prices: dict[ProductId, Money]  # requires-python is >=3.14
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class PriceListPublished:
    prices: Mapping[ProductId, Money]
```
