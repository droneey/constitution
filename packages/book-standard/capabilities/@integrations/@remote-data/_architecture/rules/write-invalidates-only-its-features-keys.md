---
level: should
fact-type: code-lives-in-layer
about: {role: code, concept: binding-unit}
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **remote-data write**'s **binding unit** invalidates only its own **feature**'s keys, named through its **feature**'s **key factory**. A refresh across **features** is made by the **composition module** that combines them, through a refresh each **feature**'s **surface** offers, or left to staleness.

## Why

A feature that invalidates another's keys knows that feature's keys, so it breaks whenever they change, through a coupling no import rule sees.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(input, { cache, placeOrder }, context)
  await placeOrder(input, context)

  cache.invalidate(orderKeys.all)
  cache.invalidate(["carts"])  # the carts feature's keys, by hand
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/place-order
function onPlaceOrder(input, { cache, placeOrder }, context)
  await placeOrder(input, context)

  cache.invalidate(orderKeys.all)

# composition/checkout/presentation/bindings/commands/check-out
function onCheckOut(input, { cache, checkOut }, context)
  await checkOut(input, context)

  refreshOrders(cache)
  refreshCarts(cache)
```
