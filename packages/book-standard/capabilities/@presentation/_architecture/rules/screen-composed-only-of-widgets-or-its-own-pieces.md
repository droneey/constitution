---
level: should
fact-type: code-lies-in-code
about:
  role: whole
  concept: screen
with: []
tightens: null
---

Every **screen**'s layout is composed only of **widgets** and of **screen pieces** of its own.

## Why

Markup a screen lays out outside its screen pieces is proven only through the screen and its loading, never alone with the data it is handed.

## Examples

```pseudo title="Avoid"
# presentation/screens/order-screen
component OrderScreen({ params })
  let order = showOrder(params.orderId)

  when order
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: order.error, onRetry: order.retry)
    is Loaded then return Stack(
      OrderDetails({ order: order.data }),
      Row(Text("Total"), Text(formatMoney(order.data.total)))  # markup outside any piece
    )
```

```pseudo title="Prefer"
# presentation/screens/order-screen
component OrderScreen({ params })
  let order = showOrder(params.orderId)

  when order
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: order.error, onRetry: order.retry)
    is Loaded then return Stack(
      OrderDetails({ order: order.data }),
      OrderTotal({ total: order.data.total }),
      OrdersRecommendationsWidget({ orderId: order.data.id })
    )
```
