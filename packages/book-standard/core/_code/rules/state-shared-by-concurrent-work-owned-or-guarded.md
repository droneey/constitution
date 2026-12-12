---
level: must
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: state
with: []
tightens: null
---

All **state** that concurrent **work** reaches is owned or guarded.
Such **state**, in the **program**'s memory, is changed only by one owner that others message,
only by atomic operations, or only under a **lock**.
An operation counts as atomic only where its **language** or its **library** documents it so,
never by a **lock** the runtime holds for its own sake, such as a global **interpreter** **lock**.

## Why

Two pieces of work that change one value unguarded lose an update at random.

## Examples

```pseudo title="Avoid"
function reserve(reserved, sku, quantity)
  let current = reserved.get(sku)

  reserved.set(sku, current + quantity)

# root/stock: one map, handed to every request handler
let reserved = new Map()
```

```pseudo title="Prefer"
function reserve(reserved, sku, quantity)
  reserved.add(sku, quantity)

# root/stock
let reserved = new AtomicCounters()
```
