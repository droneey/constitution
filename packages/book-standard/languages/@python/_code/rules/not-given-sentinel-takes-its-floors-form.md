---
level: must
fact-type: value-has-type
about: {role: value, concept: not-given}
with: []
tightens: null
---

Every sentinel of a “**not given**” is the built-in `sentinel` while the `requires-python` floor is 3.15 or later, and the one **member** of an `enum.Enum` of its own while it is lower, never of a `StrEnum` or an `IntEnum`.

## Why

Without a declared sentinel “not given” and “cleared” are one `None`, so a patch clears a field its caller never named, two sentinels for one meaning fail each other's identity check, and a sentinel that is a `str` passes the type check wherever a string is expected, so it is stored as one.

## Examples

```py title="Avoid"
def patch_customer(customer: Customer, *, phone: str | None = None) -> Customer:
    if phone is None:  # a phone cleared on purpose is ignored too
        return customer
    return replace(customer, phone=phone)
```

```py title="Prefer"
class NotGiven(Enum):
    NOT_GIVEN = auto()


def patch_customer(
    customer: Customer, *, phone: str | None | NotGiven = NotGiven.NOT_GIVEN
) -> Customer:
    if phone is NotGiven.NOT_GIVEN:
        return customer
    return replace(customer, phone=phone)
```
