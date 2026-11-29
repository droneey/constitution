---
level: must
fact-type: value-built-by-code
about: {role: value, concept: cache-key}
with: []
tightens: null
---

Every **cache key** is built only by its owner's **key factory**, never written by hand. The owner is the **feature** or the **composition module** that owns the key's **operation**.

## Why

A key written by hand in two places drifts, and an invalidation then misses the data it meant to refresh — a single source of truth.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
cache.read(["carts", cartId], fetchCart)

# carts/presentation/bindings/commands/add-line
cache.invalidate(["cart", input.cartId])  # misses the entry above
```

```pseudo title="Prefer"
# carts/presentation/cart-keys
let cartKeys = {
  all: ["carts"],
  buildDetail: function(cartId) [...cartKeys.all, cartId]
}

# carts/presentation/bindings/queries/show-cart
cache.read(cartKeys.buildDetail(cartId), fetchCart)
```
