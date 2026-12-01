---
level: should
fact-type: set-has-member
about:
  role: set
  concept: closed-set
with: []
tightens: null
---

Every **closed set**'s meaning for one **concern**, such as a label, a **rule of the business** or a **next step**, is decided in one place: a record keyed by **member** that the **type** checker proves complete, or one **function**'s exhaustive **branch**. Every **member** of a **closed set** the **program** names is reached by its **name**, never as a **literal** repeated at each use.

## Why

A record the type checker cannot prove complete, or a branch that is not exhaustive, gives a new member a meaning nobody chose, and no check shows where.

## Examples

```pseudo title="Avoid"
# order/transitions/order.transitions
if order.status is Draft then
  throw new OrderNotRefundableError()

# order/services/refund-quote.service
if order.status is Paid
  or order.status is Shipped then
  return quoteFor(order)
```

```pseudo title="Prefer"
# order/value-objects/order-status.value-object
function checkIsRefundable(status)
  when status
    is Draft then return false
    is Paid then return true
    is Shipped then return true

# order/transitions/order.transitions
if not checkIsRefundable(order.status) then
  throw new OrderNotRefundableError()

# order/services/refund-quote.service
if checkIsRefundable(order.status) then
  return quoteFor(order)
```
