---
level: must
fact-type: value-has-type
about: {role: value, concept: value}
with: []
tightens: illegal-state-unrepresentable
---

Every **value** with distinct **stages** is a union of **dataclasses**, one per **stage**, each holding only its **stage**'s fields.

## Why

One class for every stage carries fields that most stages leave empty, so code reads a field its stage never set, while a class per stage gives each branch on it only the fields its stage has — make illegal states unrepresentable.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True, kw_only=True)
class Order:
    id: OrderId
    status: OrderStatus
    paid_at: datetime | None
    tracking_number: TrackingNumber | None
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class DraftOrder:
    id: OrderId


@dataclass(frozen=True, slots=True, kw_only=True)
class PaidOrder:
    id: OrderId
    paid_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class ShippedOrder:
    id: OrderId
    paid_at: datetime
    tracking_number: TrackingNumber


type Order = DraftOrder | PaidOrder | ShippedOrder
```
