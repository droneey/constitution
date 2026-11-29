---
level: must
fact-type: code-calls-code
about: {role: callee, concept: binding-unit}
with: []
tightens: null
---

Within the **interface**, only **screens** and **widgets** consume **binding units**, and no **presentational component** does.

## Why

A component that reaches a binding unit renders only the data that unit gives, never what its caller hands it.

## Examples

```pseudo title="Avoid"
# orders/presentation/components/orders-table
component OrdersTable()
  let orders = showOrders()

  return Table(rows: orders.data, renderRow: OrdersTableRow)
```

```pseudo title="Prefer"
# orders/presentation/components/orders-table
component OrdersTable({ orders })
  return Table(rows: orders, renderRow: OrdersTableRow)

# orders/presentation/widgets/orders-list-widget
component OrdersListWidget()
  let orders = showOrders()

  when orders
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: orders.error, onRetry: orders.retry)
    is Loaded then return OrdersTable({ orders: orders.data })
```
