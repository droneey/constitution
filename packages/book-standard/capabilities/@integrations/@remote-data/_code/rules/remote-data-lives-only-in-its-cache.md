---
level: must
fact-type: artefact-copies-artefact
about:
  role: original
  concept: remote-data
with: []
tightens: null
---

Every piece of **remote data** lives in the **program** only in its **remote-data cache**, never copied into **state** the **program** keeps elsewhere. Exempt: a replica the **program** declares with its **source** and its refresh, and an **identifier** or a follow-up a **remote system** minted for what the **program**'s own **command** started, which the **program** keeps as its own record.

## Why

A copy goes stale the moment the remote system changes the data, and the program then acts on the copy — a single source of truth.

It builds on `fact-has-one-source`.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
function showCart(cartId, { cache, getCart })
  let cart = await cache.read(cartKeys.buildDetail(cartId), function(context)
    getCart({ cartId }, context))

  cartStore.set(cart)  # a second copy, stale once the server changes it
```

```pseudo title="Prefer"
# carts/presentation/bindings/queries/show-cart
function showCart(cartId, { cache, getCart })
  return cache.read(cartKeys.buildDetail(cartId), function(context)
    getCart({ cartId }, context))
```

## Reads
