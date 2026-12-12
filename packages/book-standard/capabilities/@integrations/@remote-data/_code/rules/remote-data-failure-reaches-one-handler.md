---
level: must
fact-type: failure-reaches-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** of a **remote-data read**
or of a **remote-data write** reaches one **handler** the **program** registers on its
**remote-data cache**.

## Why

A failure any read or write can meet, such as an ended session,
is otherwise handled at each read and write, each its own way, and missed at one of them.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/queries/show-cart
try
  return await cache.read(cartKeys.buildDetail(cartId), fetchCart)
catch UnauthenticatedError
  goToSignIn()

# orders/presentation/bindings/queries/show-orders
return cache.read(orderKeys.list(), fetchOrders)  # an ended session missed here
```

```pseudo title="Prefer"
# root/cache
let cache = createCache({ onFailure: handleRemoteFailure })

# carts/presentation/bindings/queries/show-cart
return cache.read(cartKeys.buildDetail(cartId), fetchCart)
```

## Specs
