---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** that runs as a step in a required order returns what the **next step** takes, so the **types** hold the order and no caller has to know it.

## Why

An order of calls only the documentation states fails for the first caller who does not know it, at run time and far from the step it missed.

## Examples

```pseudo title="Avoid"
let checkout = createCheckout(cart)
checkout.reserveStock(context)
checkout.price()
checkout.submit(context)       # fails unless both ran first
```

```pseudo title="Prefer"
function reserveStock(cart: Cart, context) -> ReservedCart
function price(cart: ReservedCart) -> PricedCart
function submit(cart: PricedCart, context) -> Order

let reservedCart = reserveStock(cart, context)
let pricedCart = price(reservedCart)
let order = submit(pricedCart, context)
```
