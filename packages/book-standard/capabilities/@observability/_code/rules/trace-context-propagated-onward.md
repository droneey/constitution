---
level: should
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every **call** to another system carries the **trace context** of the **work** that made it, in the W3C **Trace Context**.

## Why

A trace that stops at the program's boundary shows how long the work took but not where the time went — W3C Trace Context.

## Examples

```pseudo title="Avoid"
# libs/payment-provider-client/send
function send(request, context)
  return withClientSpan(request.operation, context, function(span)
    transport.send(request, { signal: context.signal }))  # the provider starts a trace of its own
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
