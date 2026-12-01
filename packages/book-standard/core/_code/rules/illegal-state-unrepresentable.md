---
level: must
fact-type: value-has-type
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** with distinct **stages** is a union keyed by its **stage**, in its **language**'s form for a union, never a bag of optional fields and flags that allows combinations no **stage** has. So is every **value** that takes one of several forms, keyed by a field that names its form.

## Why

A bag of optional fields and flags lets code build a combination no stage has, which every reader guards against and some code one day produces — make illegal states unrepresentable.

## Examples

```pseudo title="Avoid"
type Order = {
  isPaid: Boolean,
  paidAt?: Instant,
  isShipped: Boolean,
  trackingNumber?: TrackingNumber
}

# shipped yet unpaid still compiles
let order = { isPaid: false,
  isShipped: true }
```

```pseudo title="Prefer"
type Order = DraftOrder | PaidOrder
  | ShippedOrder
type DraftOrder = { stage: "draft" }
type PaidOrder = {
  stage: "paid",
  paidAt: Instant
}
type ShippedOrder = {
  stage: "shipped",
  paidAt: Instant,
  trackingNumber: TrackingNumber
}
```
