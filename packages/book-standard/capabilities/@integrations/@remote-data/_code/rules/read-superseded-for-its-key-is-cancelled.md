---
level: must
fact-type: call-carries-value
about: {role: call, concept: remote-data-read}
with: []
tightens: null
---

Every **remote-data read** superseded for its key is cancelled, so only the latest **answer** reaches the **remote-data cache**. A **remote-data read** is superseded by one that replaces what is cached for its key, such as a refetch after a **remote-data write** or an invalidation.

## Why

An answer that arrives late otherwise overwrites a newer one, and the program shows data it no longer asked for.

It builds on `outside-call-can-be-cancelled`.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/rename-cart
function onRenameCart(input, { cache, renameCart }, context)
  await renameCart(input, context)

  cache.invalidate(cartKeys.all)  # an older read still in flight may land after the refetch
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/rename-cart
function onRenameCart(input, { cache, renameCart }, context)
  await cache.cancel(cartKeys.all)
  await renameCart(input, context)

  cache.invalidate(cartKeys.all)
```
