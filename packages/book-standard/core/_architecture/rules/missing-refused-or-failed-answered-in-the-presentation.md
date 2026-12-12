---
level: should
fact-type: value-built-by-code
about:
  role: value
  concept: answer
with: []
tightens: null
---

Every **answer** the **program** gives when something is missing, refused or failed,
such as a not-found **answer**, a redirect, what a refusal shows its **user**,
a **failure**'s message with its **exit code** or its response,
or the **answer** of the **handler of last resort**,
is decided by the **operation**'s **binding unit**, the **delivery unit** that renders it,
or an **interface-wide unit**, and by no **unit** of another **layer**.

## Why

Such an answer decided elsewhere ties the business to one interface's way of answering,
or sits in the root or a registration, where no case proves it — Humble Object.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/queries/get-order.use-case
function createGetOrder({ orderQueries })
  return function(input, context)
    let order = orderQueries.find(input.orderId, context)

    if order is <absent> then
      return notFound()

    return order
```

```pseudo title="Prefer"
# orders/application/use-cases/queries/get-order.use-case
function createGetOrder({ orderQueries })
  return function(input, context)
    let order = orderQueries.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    return order

# orders/presentation/bindings/queries/show-order
function showOrder(request, getOrder, context)
  try
    return ok(getOrder(parseGetOrderInput(request.params), context))
  catch OrderNotFoundError
    return notFound()
```
