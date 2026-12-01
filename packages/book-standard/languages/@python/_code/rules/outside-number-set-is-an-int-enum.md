---
level: must
fact-type: set-has-member
about:
  role: set
  concept: set
with: []
tightens: null
---

Every **set** of numbers another system defines, such as **exit** statuses or HTTP statuses, is an `enum.IntEnum`, the **program**'s own or the **standard library**'s such as `http.HTTPStatus`, whose **members** hold those numbers, the keys of its **total table**.

## Why

The numbers are fixed by the other system, so a string enumeration would hold a second spelling the other side never reads.

## Examples

```py title="Avoid"
@unique
class DeclineCode(StrEnum):
    INSUFFICIENT_FUNDS = "insufficient-funds"  # the issuer sends 51
    CARD_EXPIRED = "card-expired"
```

```py title="Prefer"
@unique
class DeclineCode(IntEnum):
    INSUFFICIENT_FUNDS = 51
    CARD_EXPIRED = 54
```
