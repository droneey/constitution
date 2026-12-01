---
level: must
fact-type: code-compares-value
about:
  role: value
  concept: absence
with: []
tightens: null
---

Every **absence** is tested by `is None` or `is not None`, never by truthiness, while the **value** is not a `bool`. While `None` is itself a **value** a caller passes, “**not given**” is one sentinel declared once. The sentinel is the built-in `sentinel` while the `requires-python` floor is 3.15 or later, and the one **member** of an `enum.Enum` of its own while it is lower, never of a `StrEnum` or an `IntEnum`.

## Why

Truthiness also treats `0`, `''` and `[]` as absent, and one `None` for “not given” and “cleared” makes a patch clear a field nobody named — PEP 8 and PEP 661.

## Examples

```py title="Avoid"
_DEFAULT_FREE_DELIVERY_FROM: Final = Decimal("100")


def resolve_free_delivery_from(configured: Decimal | None) -> Decimal:
    return configured or _DEFAULT_FREE_DELIVERY_FROM  # a configured 0 reads as absent
```

```py title="Prefer"
_DEFAULT_FREE_DELIVERY_FROM: Final = Decimal("100")


def resolve_free_delivery_from(configured: Decimal | None) -> Decimal:
    if configured is None:
        return _DEFAULT_FREE_DELIVERY_FROM
    return configured
```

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
