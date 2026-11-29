---
level: must
fact-type: code-lives-in-layer
about: {role: code, concept: binding-unit}
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **remote-data write**'s **binding unit** invalidates the cached data that **remote-data write** changed, in every **remote-data cache** but an **adapter cache**.

## Why

An invalidation made away from the write that knows what it changed reloads too much or misses what changed, so the program shows stale data.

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
