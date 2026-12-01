---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: rule-of-one-thing
with: []
tightens: null
---

Every **rule of one thing** is written once, beside that thing's data. It is a side-effect-free **function** of that thing alone: a **predicate** or a **derived value** of one **aggregate**, **entity** or **value object**, or an **operation** of one **value object**, such as the sum of two amounts or whether two date ranges overlap.

## Why

A rule about one thing written once beside it is changed and proven once, while a copy kept at a caller is copied with its mistakes and skipped by the next caller — information expert.

## Examples

```pseudo title="Avoid"
# orders/domain/order/value-objects/order-status.value-object
type OrderStatus = Pending | Paid | Refunded

# presentation/widgets/order-details-widget
let canRefund = order.status is Paid
```

```pseudo title="Prefer"
# orders/domain/order/value-objects/order-status.value-object
type OrderStatus = Pending | Paid | Refunded

function checkCanRefund(status)
  return status is Paid

# presentation/widgets/order-details-widget
let canRefund = checkCanRefund(order.status)
```
