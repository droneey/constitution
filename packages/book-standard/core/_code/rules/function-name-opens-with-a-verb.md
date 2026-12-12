---
level: should
fact-type: name-opens-with-word
about:
  role: name
  concept: function-name
with: []
tightens: null
---

Every **function name** opens with a verb for what its **function** does,
never with a **boolean prefix**, one of `${parameter.boolean-prefixes}`.
Exempt: a **handler name**, an **imposed name**,
and the **name** of a **function** read as the **value** it gives, such as a property's.

## Why

A verb tells the reader that a call does something and what, and only a value is named without one;
a function named like a boolean reads as the boolean it returns, so a missing call
(`if isPaid` where `isPaid(invoice)` was meant) passes as a value that is always true.

## Examples

```pseudo title="Avoid"
function total(order) -> Money
function isPaid(invoice) -> Boolean
```

```pseudo title="Prefer"
function computeTotal(order) -> Money
function checkIsPaid(invoice) -> Boolean

let isPaid = checkIsPaid(invoice)
```
