---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: code}
with: []
tightens: null
---

No **code** holds a nested conditional expression. Exempt: a binding form the **language** made for testing the **value** it binds.

## Why

A terse, clever line saves its author a minute and is misread by every later reader, whose change then breaks what they did not decode — keep it simple.

## Examples

```pseudo title="Avoid"
function computeShippingFee(cart, customer)
  return customer.isMember ? 0
    : cart.total >= freeShippingFrom
      ? 0 : standardFee
```

```pseudo title="Prefer"
function computeShippingFee(cart, customer)
  if customer.isMember then
    return 0

  if cart.total >= freeShippingFrom then
    return 0

  return standardFee
```
