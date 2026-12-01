---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: widget
with: []
tightens: null
---

Every **widget** works wherever it is placed, needing nothing of the **screen** that holds it.

## Why

A widget that needs a screen's data breaks wherever else it is placed.

## Examples

```pseudo title="Avoid"
component OrdersRecentWidget()
  let customer = readScreenData(CustomerScreen).customer  # breaks on any other screen
  let orders = showRecentOrders(customer.id)

  return OrdersList({ orders })
```

```pseudo title="Prefer"
component OrdersRecentWidget({ customerId })
  let orders = showRecentOrders(customerId)

  return OrdersList({ orders })
```
