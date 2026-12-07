---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: call
with: []
tightens: null
---

Every **span**, **metric** and **trace context** follows OpenTelemetry. Each is emitted through its vendor-neutral API, named, measured in the unit and given the attributes its stable semantic conventions set, propagated onward in W3C **Trace Context** and exported over OTLP, and every kind of served **work item** is measured by its rate, **failures** and **duration**. Each **work item**'s **span** and those measures come from the trace middleware alone, and each outgoing **call**'s **span** from the **unit** that makes the **call** or its **client**. Where several copies of a service run at once, its telemetry names the copy that sent it. Every **metric**'s labels and every **span**'s name take their **values** from a bounded **set**, never an **identifier**, an **address** or free **text**. Exempt: from the first four sentences, a **metric** served at an OpenMetrics endpoint a collector reads, and a measure derived from a **span** outside the **program**.

## Why

Telemetry named, emitted or shipped its own way ties every instrumented line to one vendor and cannot be read across services, and a span or a measure each unit writes for itself is written twice or not at all — OpenTelemetry and the RED method.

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
