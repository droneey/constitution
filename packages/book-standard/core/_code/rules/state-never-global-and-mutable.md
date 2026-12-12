---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: state
with: []
tightens: null
---

All **state** that changes lives in **values** the **program** creates and passes in,
never at **module**, static or global level.
A cache a **module** or a **class** holds, such as a memoised **function**'s, is such **state**.
Exempt: a **spec**'s own setup that is made anew for each **case**, and the **diagnostic handles**.

## Why

Global state couples units through an order of calls no signature shows,
and leaks from one test into the next.

## Examples

```pseudo title="Avoid"
# cart/cart
let cart = { lines: [] }

function addLine(line)
  cart.lines.add(line)
```

```pseudo title="Prefer"
# cart/cart
function createCart()
  return { lines: [] }

function addLine(cart, line)
  return cart with { lines: cart.lines + [line] }
```
