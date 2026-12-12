---
level: should
fact-type: name-opens-with-word
about:
  role: name
  concept: boolean-name
with: []
tightens: null
---

Every **boolean name** opens with a **boolean prefix**: one of `${parameter.boolean-prefixes}`,
or `with` for an option that adds a part to what it configures.
It is a positive **predicate**, never a negated one.
Exempt: from the first sentence, an **imposed name**.

## Why

A condition on a name that opens with a boolean prefix reads as a question with a yes-or-no answer,
or as the part it switches on, where one without it reads as a value of some other type.

## Examples

```pseudo title="Avoid"
let paid = invoice.balance is 0
let refundable = Order.countDaysSincePlaced(order, today) <= REFUND_WINDOW_DAYS

if refundable and not paid then
  cancelOrder(order)
```

```pseudo title="Prefer"
let isPaid = invoice.balance is 0
let canRefund = Order.countDaysSincePlaced(order, today) <= REFUND_WINDOW_DAYS

if canRefund and not isPaid then
  cancelOrder(order)
```
