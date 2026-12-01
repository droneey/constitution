---
level: must
fact-type: value-written-in-artefact
about:
  role: artefact
  concept: set-member
with: []
tightens: null
---

No **member** of an `enum.StrEnum` the **program** owns has its **value** left to `auto()`. Each **value** is written out as the **string** the **program** stores and sends.

## Why

A value written out survives a member's rename, which `auto()` would carry into every stored record and message.

## Examples

```py title="Avoid"
@unique
class OrderStatus(StrEnum):
    DRAFT = auto()
    PAID = auto()
    SHIPPED = auto()
```

```py title="Prefer"
@unique
class OrderStatus(StrEnum):
    DRAFT = "draft"
    PAID = "paid"
    SHIPPED = "shipped"
```
