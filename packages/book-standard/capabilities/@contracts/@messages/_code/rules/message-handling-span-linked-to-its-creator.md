---
level: should
fact-type: value-derived-from-value
about:
  role: origin
  concept: message
with:
- observability
tightens: null
---

Every handling of a **message** runs in a **span** of the consumer kind, linked to the **trace context** the **message** carries.

## Why

A handling with no link shows as a trace of its own, cut off from the publish that caused it across the time the message waited — OpenTelemetry's messaging conventions.

## Examples

```pseudo title="Avoid"
function receive(message, context)
  let span = tracer.startSpan("process orders.order-paid")
  ...
```

```pseudo title="Prefer"
function receive(message, context)
  let span = tracer.startSpan("process orders.order-paid", {
    kind: Consumer,
    links: [extractTraceContext(message.headers)],
  })
  ...
```
