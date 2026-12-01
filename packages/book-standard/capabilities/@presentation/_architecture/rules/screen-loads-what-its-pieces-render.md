---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: screen
with: []
tightens: null
---

Every **screen** loads the data its own **screen pieces** render, from the parsed **screen address** its **registration** hands it.

## Why

A screen whose screen pieces load their own data fills in one screen piece at a time, with a loading state and an error for each.

It builds on `delivery-unit-stays-thin`.

## Examples

```pseudo title="Avoid"
# presentation/screens/order-screen
component OrderScreen({ params })
  return Stack(
    OrderDetails({ orderId: params.orderId }),
    OrderLines({ orderId: params.orderId })  # each piece loads and fails alone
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
      OrderLines({ lines: order.data.lines })
    )
```
