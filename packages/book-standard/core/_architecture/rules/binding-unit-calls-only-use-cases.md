---
level: must
fact-type: code-calls-code
about:
  role: caller
  concept: binding-unit
with: []
tightens: null
---

Every **binding unit** reaches its **operation** only through the **operation**'s **use case**, never through a **port** of its **feature**. Every **delivery unit** that serves several **operations** reaches each of them the same way, through the **operation**'s **binding unit** or by binding it itself as that **binding unit** would.

## Why

A binding or delivery unit that reaches an operation past its use case skips the use case with its rules and steps, and ties the interface to the store or service the root chose — ports and adapters.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, orders: OrderRepositoryPort)
  let order = orders.find(request.params.orderId)

  orders.save(cancel(order))

  return ok()
```

```pseudo title="Avoid"
# orders/presentation/screens/order-screen
function showOrderScreen(request, { orders: OrderQueriesPort }, context)
  return page(orders.find(request.params.orderId, context))
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, cancelOrder, context)
  let input = parseCancelOrderInput(request.params)

  # Why: the error filter answers an OrderNotFoundError for every command
  call cancelOrder(input, context)

  return ok()
```

```pseudo title="Prefer"
# orders/presentation/screens/order-screen
function showOrderScreen(request, { getOrder, listOrderLines }, context)
  let input = parseGetOrderInput(request.params)

  return page({
    order: getOrder(input, context),
    lines: listOrderLines(input, context),
  })
```
