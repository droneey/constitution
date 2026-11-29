---
level: should
fact-type: code-makes-call
about: {role: code, concept: read}
with: []
tightens: null
---

All **reads** of one key share one **request** and one entry of the **remote-data cache**.

## Why

Two readers of one key that each fetch it make two requests and may show two answers.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart-badge
let cart = await getCart({ cartId }, context)

# carts/presentation/bindings/queries/show-cart-summary
let cart = await getCart({ cartId }, context)
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart-badge
let cart = await cache.read(cartKeys.buildDetail(cartId), function(context) getCart({ cartId }, context))

# carts/presentation/bindings/queries/show-cart-summary
let cart = await cache.read(cartKeys.buildDetail(cartId), function(context) getCart({ cartId }, context))
```
