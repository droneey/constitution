---
level: should
fact-type: artefact-has-concern
about: {role: artefact, concept: function}
with: []
tightens: null
---

Every **function** does one thing.

## Why

A function that does two things cannot be named for what it does, nor tested or reused for one of them without the other.

## Examples

```pseudo title="Avoid"
function placeOrder(order)
  if order.lines is empty then
    throw new EmptyOrderError()

  let total = 0

  for each line in order.lines
    total = total + line.price

  saveOrder(order, total)
  mailer.send(order.email, "Thanks")
```

```pseudo title="Prefer"
function placeOrder(order)
  ensureNotEmpty(order)

  let total = computeOrderTotal(order)

  saveOrder(order, total)
  sendConfirmation(order)
```
