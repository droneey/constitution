---
level: should
fact-type: code-calls-code
about: {role: caller, concept: driving-adapter}
with: []
tightens: null
---

Every **driving adapter** reaches its **use case** through the **parse** of the **operation**'s **unvalidated input**. Exempt: a **reaction**'s subscription.

## Why

A parse written in each binding or delivery unit drifts from the others and fails each caller its own way — parse, don't validate. A reaction's subscription is exempt because its input is its event.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, cancelOrder, context)
  if request.params.id is empty then
    return badRequest("missing id")

  call cancelOrder({ orderId: request.params.id as OrderId }, context)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, cancelOrder, context)
  let input = parseCancelOrderInput({ orderId: request.params.id })

  call cancelOrder(input, context)
```
