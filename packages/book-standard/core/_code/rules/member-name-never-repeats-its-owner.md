---
level: should
fact-type: name-contains-word
about: {role: name, concept: member-name}
with: []
tightens: null
---

Every **member name** says what sets its **member** apart. It never repeats the **name** of the **type** or the object its **member** belongs to. Exempt: a **name** a **module** exports.

## Why

The owner is written beside every use of its member, so the member's name is read for the part that differs: the owner said again is noise that hides it, and a name that does not say it hides which member is meant.

## Examples

```pseudo title="Avoid"
type Order = {
  orderId: OrderId,
  orderTotal: Money,
  orderLines: List<OrderLine>
}

let total = order.orderTotal
```

```pseudo title="Prefer"
type Order = {
  id: OrderId,
  total: Money,
  lines: List<OrderLine>
}

let total = order.total
```

```pseudo title="Avoid"
type Shipment = {
  date1: CalendarDate,
  date2: CalendarDate,
}
```

```pseudo title="Prefer"
type Shipment = {
  shippedOn: CalendarDate,
  deliveredOn: CalendarDate,
}
```
