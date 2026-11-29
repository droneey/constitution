---
level: should
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** of a **type**, a **function**, a variable, a **constant**, an **enumeration** or an **enumeration**'s **member** takes the case its **language**'s convention sets for that kind.

## Why

A name in a case its convention does not set for its kind no longer tells a reader whether it is a type, a value or a constant, so each name is looked up at its declaration.

## Examples

```pseudo title="Avoid"
type order_status = Draft | Paid

function Cancel(Order)
  let refund_amount = Order.total

  return Order with { refunded: refund_amount }
```

```pseudo title="Prefer"
type OrderStatus = Draft | Paid

function cancel(order)
  let refundAmount = order.total

  return order with { refunded: refundAmount }
```
