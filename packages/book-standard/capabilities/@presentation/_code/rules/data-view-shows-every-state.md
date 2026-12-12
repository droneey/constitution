---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** that shows data it loads shows each state its data can have,
never a default for data not yet loaded.
Those states are loading, **failure**, content, and empty or not found.
A reload, such as a list read again as the **person** types,
keeps the shown content in place until the new one arrives, beside the **error** when it fails.

## Why

An empty view cannot otherwise be told from a slow or a broken one,
and content that blinks or vanishes on a reload reads as a failure — stale-while-revalidate.

## Examples

```pseudo title="Avoid"
component OrderList()
  let orders = showOrders()

  return List(items: orders.data ?? [], renderItem: OrderRow)  # loading and failure read as no orders
```

```pseudo title="Prefer"
component OrderList()
  let orders = showOrders()

  when orders
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: orders.error, onRetry: orders.retry)
    is Loaded then
      if orders.data is empty then
        return NoOrdersYet()

      return List(items: orders.data, renderItem: OrderRow)
```
