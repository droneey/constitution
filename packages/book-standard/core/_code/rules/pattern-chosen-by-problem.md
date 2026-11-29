---
level: should
fact-type: activity-changes-artefact
about: {role: activity, concept: design-problem}
with: []
tightens: null
---

Every **problem that calls for a pattern** takes the one known for it. Such pairs include the **stages** of a thing and a union of its **stages** with pure **transition functions**; an outside API turned into the **contract** the **code** needs and a wrapper that translates it; and a **fact** others react to and an **event**.

## Why

An invented pattern is learned and kept by every reader, where the known one for its problem is recognised at a glance.

## Examples

```pseudo title="Avoid"
type Order = {
  isPaid: Boolean,
  isShipped: Boolean,
  isCancelled: Boolean
}
# shipped and cancelled at once?
```

```pseudo title="Prefer"
type OrderState =
  Draft | Paid | Shipped | Cancelled

function pay(order: Draft): Paid
function ship(order: Paid): Shipped
function cancel(order: Draft | Paid): Cancelled
```
