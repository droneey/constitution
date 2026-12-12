---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: message
with:
- observability
tightens: null
---

Every **message** carries the **trace context** of the **work** that created it,
never that of the step that publishes it.
It travels in the **message**'s headers or metadata,
and beside the **message** wherever a **store** holds it before it is published.

## Why

A trace that stops at the message broker shows the publish and the handling
as two unrelated stories, and a publishing step's own context ties every message to a timer —
W3C Trace Context.

## Examples

```pseudo title="Avoid"
function relay(entry, context)
  call publishConfirmed(entry.message, {
    headers: { traceparent: readCurrentTraceparent() },
  }, context)
```

```pseudo title="Prefer"
function placeOrder(order, transaction)
  call orders.save(order, transaction)
  call outbox.add({
    message: orderPlaced(order),
    traceparent: readCurrentTraceparent(),
  }, transaction)

function relay(entry, context)
  call publishConfirmed(entry.message, {
    headers: { traceparent: entry.traceparent },
  }, context)
```
