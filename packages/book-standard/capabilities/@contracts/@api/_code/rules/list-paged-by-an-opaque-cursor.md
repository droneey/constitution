---
level: must
fact-type: value-holds-value
about: {role: whole, concept: list}
with: []
tightens: null
---

Every **list** is paged by an opaque **cursor**, never by an offset. The server issues a **cursor** with each page but the last, and its caller reads nothing from the **cursor**'s form.

## Why

An offset skips or repeats rows added between pages and grows slower with depth, and an opaque cursor can change its form without breaking callers.

## Examples

```pseudo title="Avoid"
function listOrders(request, context)
  let items = orderQueries.list({
    offset: request.offset,
    limit: pageSize,
  }, context)

  return { items }
```

```pseudo title="Prefer"
function listOrders(request, context)
  let after = if request.cursor then decodeCursor(request.cursor) else <absent>
  let rows = orderQueries.listAfter(after, pageSize + 1, context)
  let items = rows.take(pageSize)

  return {
    items,
    nextCursor: if rows.length > pageSize then encodeCursor(items.last) else <absent>,
  }
```
