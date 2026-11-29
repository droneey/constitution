---
level: must
fact-type: value-written-in-format
about: {role: value, concept: not-given}
with: []
tightens: null
---

While `None` is itself a **value** a caller passes, as a patch that clears a field passes it, every “**not given**” is one sentinel declared once.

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
