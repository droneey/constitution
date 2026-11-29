---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: invariant-checked-at-construction
---

Every **value** with an **invariant** whose **type** is a **dataclass** checks the **invariant** in its `__post_init__`.

## Why

A check kept in a function of its own is skipped by every other way of building the value (the constructor, `replace`, a parser) while each of them passes through `__post_init__` — parse, don't validate.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Quantity:
    value: int


def make_quantity(value: int) -> Quantity:
    if value <= 0:
        raise NonPositiveQuantityError(value)
    return Quantity(value=value)
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Quantity:
    value: int

    def __post_init__(self) -> None:
        if self.value <= 0:
            raise NonPositiveQuantityError(self.value)
```
