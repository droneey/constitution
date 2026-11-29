---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: function}
with: []
tightens: null
---

Every **starting transition**, **rebuild from storage** and **function** that changes a **value** with an **invariant** and a **starting transition** checks every **invariant** of what it builds.

## Why

A transition, a rebuild or a change that skips one invariant builds a value that exists invalid, so every caller checks it again, and the one that forgets passes it on — parse, don't validate.

## Examples

```pseudo title="Avoid"
function removeLine(order, lineId)
  return order with { lines: order.lines.without(lineId) }
# an order left with no lines
```

```pseudo title="Prefer"
function removeLine(order, lineId)
  if order.lines.count is 1 then
    throw new EmptyOrderError()

  return order with { lines: order.lines.without(lineId) }
```
