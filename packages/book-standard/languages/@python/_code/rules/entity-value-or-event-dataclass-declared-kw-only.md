---
level: should
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: dataclass
with: []
tightens: null
---

Every **dataclass** of an **entity**, a **value** equal by its data or an **event** is declared `kw_only=True`.

## Why

A field set by position is swapped unseen with another of its type, and a field added between two others shifts every call that builds the value.

## Examples

```py title="Avoid"
@dataclass(frozen=True, slots=True)
class Shipment:
    order_id: OrderId
    origin: Address
    destination: Address


Shipment(order_id, customer_address, warehouse_address)  # swapped, unseen
```

```py title="Prefer"
@dataclass(frozen=True, slots=True, kw_only=True)
class Shipment:
    order_id: OrderId
    origin: Address
    destination: Address


Shipment(order_id=order_id, origin=warehouse_address, destination=customer_address)
```
