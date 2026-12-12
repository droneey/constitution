---
level: should
fact-type: code-lies-in-code
about:
  role: whole
  concept: screen
with: []
tightens: null
---

Every **screen** renders its data only through **screen pieces** of its own and **widgets**,
never in markup of its own.

## Why

Data a screen renders in markup of its own is proven only through the screen and its loading,
never alone with the data it is handed.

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
      Row(Text("Total"), Text(formatMoney(order.data.total)))  # data in the screen's own markup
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
