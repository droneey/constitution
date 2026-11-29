---
level: should
fact-type: failure-carried-by-value
about: {role: failure, concept: failure}
with: []
tightens: null
---

No **failure** a **user** sees shows a stack trace or the **program**'s internals.

## Why

A user cannot act on a trace, and internals shown to a user leak how the program works.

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
