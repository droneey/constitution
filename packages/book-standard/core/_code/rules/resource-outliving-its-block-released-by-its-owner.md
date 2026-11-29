---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: resource}
with: []
tightens: null
---

Every handle, connection, **lock** or subscription the **code** acquires that outlives the block of **code** that acquired it is released by the owner that holds it, on every **way out**, a **failure**'s included.

## Why

A release written only on the path that succeeds leaks on the first failure, and the leak shows far from its cause.

## Examples

```pseudo title="Avoid"
# root/database
let pool = openPool(databaseUrl)
let placeOrder = createPlaceOrder({ pool })
# nothing closes the pool when the program stops
```

```pseudo title="Prefer"
# root/database
let pool = openPool(databaseUrl)
let placeOrder = createPlaceOrder({ pool })

onStop(() -> pool.close())
```
