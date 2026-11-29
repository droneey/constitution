---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: function}
with: []
tightens: null
---

Every **function** works at one level of abstraction. It calls steps named for what they do, or does one step itself.

## Why

A function that mixes the steps of a task with the details of one of them makes its reader switch between the two at every line, and hides the task behind the details.

## Examples

```pseudo title="Avoid"
function checkOut(cart, context)
  let order = placeOrder(cart, context)
  let cents = 0

  for line in order.lines
    cents = cents + line.unitPriceCents * line.quantity

  call payments.charge(Money.convertFromCents(cents, order.currency), context)
  sendReceipt(order, context)
```

```pseudo title="Prefer"
function checkOut(cart, context)
  let order = placeOrder(cart, context)

  chargeOrder(order, context)
  sendReceipt(order, context)
```
