---
level: must
fact-type: set-has-member
about:
  role: set
  concept: closed-set
with: []
tightens: closed-set-declared-as-one-enumeration
---

Every **closed set** of named **values** the **program** owns is an `enum.StrEnum` marked `@unique`, never a union of `Literal` **strings**. Exempt: the one-member **enumeration** of a sentinel.

## Why

A second name for one value is an alias, not a member, so the set holds fewer members than it writes, and `@unique` refuses that second name.

## Examples

```py title="Avoid"
type PaymentMethod = Literal["card", "transfer", "cash"]
```

```py title="Prefer"
@unique
class PaymentMethod(StrEnum):
    CARD = "card"
    TRANSFER = "transfer"
    CASH = "cash"
```
