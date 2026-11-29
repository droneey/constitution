---
level: must
fact-type: value-written-in-format
about: {role: value, concept: absence}
with: []
tightens: absence-spelled-by-one-value
---

Every **absence** is `None`, and every **value** that may be absent is typed `T | None`. Exempt: an **absence** whose spelling an **outside format**, or an API the **code** calls, imposes, and a “**not given**” while `None` is itself a **value** a caller passes.

## Why

A second spelling of absence, such as an empty string or a `-1`, needs a second check, which some code forgets, while an optional type makes the type checker ask for the one check `None` needs.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Customer:
    id: CustomerId
    phone: str  # "" when the customer gave none
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Customer:
    id: CustomerId
    phone: str | None
```
