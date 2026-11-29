---
level: must
fact-type: call-carries-value
about: {role: value, concept: cursor}
with: []
tightens: null
---

Every **cursor** is accepted back only with the filter and the order it was issued for. One sent with another filter or order is refused.

## Why

A cursor read against another filter or order points into a list it was never a position of, so its page silently skips or repeats items.

## Examples

```pseudo title="Avoid"
function readCursor(request)
  return decodeCursor(request.cursor).position
```

```pseudo title="Prefer"
function readCursor(request)
  let cursor = decodeCursor(request.cursor)

  if cursor.queryHash is not hash(request.filter, request.sort) then
    throw new CursorQueryMismatchError()

  return cursor.position
```
