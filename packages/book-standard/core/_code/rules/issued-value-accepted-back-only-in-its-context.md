---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** the **program** issues for a caller to hand back, such as a **token** or a position in a list, is accepted back only in the context it was issued for, such as its caller, its **operation** and the filter and the order it was asked with. One handed back in any other context is refused.

## Why

A value accepted outside the context it was issued for lets one caller replay what was issued to another, or reach an operation it was never given, and a position in a list carried over to another filter or order skips or repeats items without a failure.

## Examples

```pseudo title="Avoid"
function listOrders(request, context)
  let position = decodeCursor(request.cursor)

  return orderQueries.list(request.filter, { after: position }, context)
```

```pseudo title="Prefer"
function listOrders(request, context)
  let position = decodeCursor(request.cursor)

  if position.filter is not request.filter
    or position.order is not request.order
    or position.callerId is not context.actor.id then
    throw new CursorContextMismatchError()

  return orderQueries.list(request.filter, { after: position.key }, context)
```
