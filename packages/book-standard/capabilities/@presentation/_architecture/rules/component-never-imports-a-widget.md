---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: presentational-component}
with: []
tightens: null
---

No **presentational component** imports a **widget**.

## Why

A component that holds a widget holds its logic too, and stops being presentational.

## Examples

```pseudo title="Avoid"
# orders/presentation/components/orders-sidebar
import { OrdersRecentWidget } from "../../widgets/orders-recent-widget"

component OrdersSidebar({ title, customerId })
  return Stack(Heading(title), OrdersRecentWidget({ customerId }))
```

```pseudo title="Prefer"
# orders/presentation/components/orders-sidebar
component OrdersSidebar({ title, recentOrders })
  return Stack(Heading(title), recentOrders)

# presentation/screens/customer-screen
OrdersSidebar({
  title: customer.name,
  recentOrders: OrdersRecentWidget({ customerId: customer.id })
})
```

## Libraries
