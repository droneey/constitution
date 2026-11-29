---
level: should
fact-type: text-contains-word
about: {role: word, concept: name}
with: []
tightens: null
---

Every **name** is searchable: a **text** search for it finds its own uses, not a crowd of other **words** that contain it.

## Why

A name a search cannot single out is missed by every search, so a change to it misses some of its uses.

## Examples

```pseudo title="Avoid"
const max = 20
function getAt(order, index)
let id = Order.getId(order)

if Order.countLines(order) > max then
  return TooManyLinesError({ id })
```

```pseudo title="Prefer"
const MAX_LINES_PER_ORDER = 20
function getOrderLineAt(order, index)
let orderId = Order.getId(order)

if Order.countLines(order) > MAX_LINES_PER_ORDER then
  return TooManyLinesError({ orderId })
```
