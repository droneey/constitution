---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: production-code}
with: []
tightens: null
---

No **production code** checks anything with an `assert` statement. A check it makes is an `if` that raises.

## Why

An interpreter run with optimisation strips every `assert`, so a check written as one vanishes from that run.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Quantity:
    value: int

    def __post_init__(self) -> None:
        assert self.value > 0  # stripped under python -O
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Quantity:
    value: int

    def __post_init__(self) -> None:
        if self.value <= 0:
            raise NonPositiveQuantityError(self.value)
```
