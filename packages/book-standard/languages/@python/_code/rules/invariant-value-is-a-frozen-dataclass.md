---
level: must
fact-type: value-has-type
about:
  role: value
  concept: invariant-value
with: []
tightens: null
---

Every **invariant value** is a **dataclass** declared with `frozen=True, slots=True`, never a `NamedTuple` or a parsing **library**'s model. It checks its **invariant** in its `__post_init__`, which every way of building it, `dataclasses.replace` included, runs. It holds only immutable fields, each map as a `frozendict` while the `requires-python` floor is 3.15 or later and as a tuple of its key-value pairs while it is lower.

## Why

The generated `__eq__` and `__hash__` then compare and hash it by its data, while a `dict` field, even behind `Mapping`, changes under the check and leaves it unhashable, a `NamedTuple` equals any tuple of the same items and a parsing library's model carries the library's behaviour beside the data.

## Examples

```py title="Avoid"
class Quantity(NamedTuple):  # equals any tuple of one int
    value: int
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Quantity:
    value: int

    def __post_init__(self) -> None:
        if self.value <= 0:
            raise NonPositiveQuantityError(self.value)
```
