---
level: should
fact-type: occurrence-recorded-in-diagnostic
about: {role: occurrence, concept: call}
with: []
tightens: null
---

Every **call** a **work item** makes to another system is traced by the **unit** that makes it. The **call**'s **span** and the **trace context** it carries are written in that **unit**, an **adapter** or another **unit** at the **edge**, or by the **client** through which it reaches the system.

## Why

A call's span left to the use case, the adapter or a wrapper, each by its own choice, is written twice for one call or not at all, while the unit that makes the call, with its client, is the one place every such call passes.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/pay-order.use-case
let span = tracer.startSpan("charge")  # the use case traces the call

await payments.charge(order.totalCents, { key: order.paymentKey }, context)
span.end()
```

```pseudo title="Prefer"
# libs/payment-provider-client/send
function send(request, context)
  return withClientSpan(request.operation, context, function(span)
    transport.send({
      ...request,
      headers: { ...request.headers, ...buildTraceContextHeaders(span) }
    }, { signal: context.signal }))
```
