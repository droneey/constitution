---
level: must
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: component}
with: []
tightens: null
---

Every **component** that shows data it loads shows each state its data can have: loading, **failure**, content, and the empty or not-found state where its data can be empty or missing. No default stands in for its data not yet loaded. Exempt: a load that ends before the delay the project sets for its **loading indicator**, whose loading state shows no indicator.

## Why

An empty view cannot otherwise be told from a slow or a broken one, and an invented default hides loading and failure behind something that looks like data, so the user does not know what to do.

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
