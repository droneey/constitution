---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: query-library
with: []
tightens: null
---

Where the **binding units** keep the **remote-data cache**,
their **query library** never pauses the **use case** that decides what happens offline.

## Why

A pause the library takes before the use case runs silently skips the offline path the use case
holds, so the business's answer for a lost connection is never given.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/add-line
cache.write(addLineCommand, { whenOffline: pause })  # add-line's queue for offline never runs
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/add-line
cache.write(addLineCommand, { whenOffline: run })
```

## Keys and refreshes
