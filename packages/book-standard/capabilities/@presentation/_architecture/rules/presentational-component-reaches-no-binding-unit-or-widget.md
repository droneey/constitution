---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: presentational-component
with: []
tightens: null
---

No **presentational component** consumes a **binding unit** or imports a **widget**. Within the **interface**, only **screens** and **widgets** consume **binding units**.

## Why

A component that reaches a binding unit renders only the data that unit gives, never what its caller hands it, and one that holds a widget holds its logic too, so either stops being presentational.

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
