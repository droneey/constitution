---
level: must
fact-type: code-calls-code
about: {role: caller, concept: driving-adapter}
with: []
tightens: null
---

Every **driving adapter** that calls a **use case** hands it the **call context**, in its **language**'s form.

## Why

A use case handed no call context cannot tell who acts, so it checks no right, and cannot hand its ports a deadline its caller set — deadline propagation.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, cancelOrder)
  let input = parseCancelOrderInput({ orderId: request.params.id })

  call cancelOrder(input)
```

```pseudo title="Prefer"
# orders/presentation/bindings/commands/cancel-order
function onCancel(request, cancelOrder)
  let input = parseCancelOrderInput({ orderId: request.params.id })
  let context = CallContext.create({
    actor: request.user,
    signal: request.signal,
    deadline: request.deadline,
  })

  call cancelOrder(input, context)
```
