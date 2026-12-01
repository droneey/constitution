---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: aggregate
with: []
tightens: null
---

Every **aggregate** is built and changed only through its transitions and its **rebuild from storage**. It is built only by its **starting transition** or that rebuild and changed only by its **aggregate moves**, each returning the new **state** as a new **value**. Every **state** its **starting transition**, its **rebuild from storage** or one of its **aggregate moves** returns is checked to keep every **invariant** of the **aggregate**. No **code** but its transitions and its rebuild builds the **aggregate**, a changed copy of it or one of its **inner entities**, and no **code** changes one in place.

## Why

A value checked only when first built is valid only until the first change made elsewhere — the aggregate pattern.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save({ ...order, status: Cancelled }, context)
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
function cancel(order)
  if order.status is Shipped then
    throw new OrderAlreadyShippedError(order.id)

  return { ...order, status: Cancelled }

# orders/domain/order/entities/order.aggregate
function restore(stored)
  if stored.lines is empty then
    throw new CorruptOrderError(stored.id)

  return stored

# orders/application/use-cases/commands/cancel-order.use-case
function createCancelOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(cancel(order), context)
```
