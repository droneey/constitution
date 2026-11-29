---
level: should
fact-type: failure-carried-by-value
about: {role: failure, concept: failure}
with: []
tightens: null
---

Every **failure** a **user** sees says what happened and what to do next.

## Why

A user can act on a next step but not on a trace.

## Examples

```text title="Avoid"
NullReferenceError: cart.lines[2].price
  at priceCart (orders/cart:42)
  at checkOut (orders/check-out:17)
```

```text title="Prefer"
Your cart could not be priced:
a product in it is no longer sold.
Remove it and check out again.
```
