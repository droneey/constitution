---
level: must
fact-type: code-lives-in-layer
about:
  role: code
  concept: binding-unit
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **remote-data write**'s **binding unit** invalidates the cached data
that **remote-data write** changed, in every **remote-data cache** but an **adapter cache**.
In an **adapter cache**, the **adapter**
that makes the **remote-data write** invalidates what it changed.
It invalidates by a **name** the entries share, such as a key prefix, a tag or a **type**,
never key by key.
Every **cache key** is built only by its owner's **key factory**, never written by hand;
the owner is the **feature** or the **composition module** that owns the key's **operation**.
A **binding unit** invalidates only its own **feature**'s keys,
and a refresh across **features** is made by the **composition module** that combines them,
through a refresh each **feature**'s **surface** offers, or left to staleness.

## Why

An invalidation made away from the write that knows what it changed, key by key,
by a hand-written key, or into another feature's keys reloads too much or misses what changed,
so the program shows stale data — a single source of truth.

## Examples

```pseudo title="Avoid"
# root/cache
let cache = createCache({
  afterEveryWrite: function() cache.invalidateEverything()
})
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/add-line
function onAddLine(input, { cache, addLine }, context)
  await cache.cancel(cartKeys.all)
  await addLine(input, context)

  cache.invalidate(cartKeys.all)
```

```pseudo title="Prefer"
# carts/adapters/cart-api
function addLine(input, context)
  let line = await http.post("/carts/lines", input, context)

  adapterCache.invalidate(cartKeys.all)
  return line
```
