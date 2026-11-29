---
level: must
fact-type: function-changes-runtime-entity
about: {role: changed, concept: invariant-value}
with: []
tightens: invariant-value-is-immutable
---

Every **invariant value** holds only immutable fields, such as a `str`, an `int`, a `Decimal`, a `tuple`, a `frozenset` or another such **value**. It holds each of its maps as a `frozendict` while the `requires-python` floor is 3.15 or later, and as a tuple of its key-value pairs while it is lower.

## Why

The generated `__eq__` and `__hash__` then compare and hash it by its data, while a `dict` field, even behind `Mapping`, changes under the check and leaves it unhashable, a `NamedTuple` equals any tuple of the same items and a parsing library's model carries the library's behaviour beside the data.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class DeliveryDays:
    days: list[Weekday]  # changes under the check and leaves the value unhashable

    def __post_init__(self) -> None:
        if not self.days:
            raise NoDeliveryDayError()
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class DeliveryDays:
    days: frozenset[Weekday]

    def __post_init__(self) -> None:
        if not self.days:
            raise NoDeliveryDayError()
```

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class VatRates:
    rates: Mapping[Country, Decimal]  # a dict behind it; requires-python is >=3.14
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class VatRates:
    rates: tuple[tuple[Country, Decimal], ...]
```
