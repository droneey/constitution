---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: remote-data-write}
with: []
tightens: null
---

Every **remote-data write** invalidates the **remote-data cache**'s entries it affects by a **name** they share, never key by key. Such a **name** is a key prefix, a tag or a **type**.

## Why

A write that invalidates one exact key at a time must list every entry it touched, and an entry it misses stays stale.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/add-line
function onAddLine(input, { cache, addLine }, context)
  await cache.cancel(cartKeys.all)
  await addLine(input, context)

  cache.invalidate(cartKeys.buildDetail(input.cartId))
  cache.invalidate(cartKeys.buildTotal(input.cartId))  # cartKeys.buildLines missed
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/add-line
function onAddLine(input, { cache, addLine }, context)
  await cache.cancel(cartKeys.all)
  await addLine(input, context)

  cache.invalidate(cartKeys.all)
```

## Failures
