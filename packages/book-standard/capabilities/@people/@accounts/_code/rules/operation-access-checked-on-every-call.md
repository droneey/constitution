---
level: must
fact-type: code-makes-decision
about:
  role: code
  concept: operation
with: []
tightens: null
---

Every **operation** checks its caller's rights itself, on every **call**,
whichever way the **call** arrives.
Hiding an **operation** from a caller who lacks the right never stands in for the check.

## Why

A caller who finds the address of an operation the interface hides calls it directly,
and a check left to one way in is skipped by every other — complete mediation.

## Examples

```pseudo title="Avoid"
# orders/presentation/components/order-actions
if checkIsPermitted(actor, RefundOrder) then
  show RefundButton

# orders/application/use-cases/commands/refund-order.use-case
function createRefundOrder({ orderRepository })
  return function(input, context)
    let order = orderRepository.find(input.orderId, context)   # any caller who finds the route refunds

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(refund(order), context)
```

```pseudo title="Prefer"
# orders/presentation/components/order-actions
if checkIsPermitted(actor, RefundOrder) then
  show RefundButton

# orders/application/use-cases/commands/refund-order.use-case
function createRefundOrder({ orderRepository, accessPolicy })
  return function(input, context)
    accessPolicy.require(context.actor, RefundOrder)

    let order = orderRepository.find(input.orderId, context)

    if order is <absent> then
      throw new OrderNotFoundError(input.orderId)

    call orderRepository.save(refund(order), context)
```
