---
level: should
fact-type: code-makes-decision
about:
  role: code
  concept: code
with: []
tightens: null
---

No way into an **operation** adds a rights check of its own beside the **operation**'s.

## Why

A check a way in adds beside the operation's is a second copy of the rule, which drifts from it, and reads as the one check to whoever reviews that way in.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/refund-order
function onRefundOrder(request, refundOrder, context)
  if context.actor.role is not Clerk then   # a second copy of the use case's rule
    return forbidden()

  call refundOrder(parseRefundOrderInput(request.params), context)

  return ok()
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/refund-order
function onRefundOrder(request, refundOrder, context)
  call refundOrder(parseRefundOrderInput(request.params), context)

  return ok()

# orders/application/use-cases/commands/refund-order.use-case
function createRefundOrder({ orderRepository, accessPolicy })
  return function(input, context)
    accessPolicy.require(context.actor, RefundOrder)
    ...
```
